(function (global) {
  'use strict';

  var TruthMeter = (global.TruthMeter = global.TruthMeter || {});

  var VALID_COMMANDS = new Set(['S', 'P', 'R', 'D', 'E']);

  /**
   * Parses incoming ASCII UART lines from the Basys MX3 PIC32:
   * - Live stream: ADC,BPM,TEMP,STATE\n  (STATE: 0=Idle, 1=Calibrating, 2=Calm, 3=Stress, 4=Motion)
   * - Flash dump:  FLASH_START ... ADC,BPM,TEMP,STATE ... FLASH_END (or legacy F,ADC,BPM,TEMP,STATE)
   */
  class UARTParser {
    constructor(callbacks) {
      this.callbacks = callbacks || {};
      this.buffer = '';
      this.inFlashDump = false;
      this.flashRecords = [];
    }

    reset() {
      this.buffer = '';
      this.inFlashDump = false;
      this.flashRecords = [];
    }

    feed(chunk) {
      if (typeof chunk !== 'string' || chunk.length === 0) {
        return;
      }

      this.buffer += chunk;

      // Guard against unbounded buffer growth if no newline arrives
      if (this.buffer.length > 65536) {
        var lastNewline = this.buffer.lastIndexOf('\n');
        if (lastNewline === -1) {
          this.buffer = this.buffer.slice(-4096);
        }
      }

      var lines = this.buffer.split(/\r?\n/);
      this.buffer = lines.pop();

      for (var i = 0; i < lines.length; i++) {
        var line = lines[i].trim();
        if (line.length > 0) {
          this._processLine(line);
        }
      }
    }

    _processLine(line) {
      if (line === 'FLASH_START') {
        this.inFlashDump = true;
        this.flashRecords = [];
        if (typeof this.callbacks.onFlashStart === 'function') {
          this.callbacks.onFlashStart();
        }
        return;
      }

      if (line === 'FLASH_END') {
        var completed = this.flashRecords.slice();
        this.inFlashDump = false;
        this.flashRecords = [];
        if (typeof this.callbacks.onFlashEnd === 'function') {
          this.callbacks.onFlashEnd(completed);
        }
        return;
      }

      if (this.inFlashDump) {
        var flashRecord = this._parseFlashLine(line);
        if (flashRecord) {
          this.flashRecords.push(flashRecord);
          if (typeof this.callbacks.onFlashProgress === 'function') {
            this.callbacks.onFlashProgress(this.flashRecords.length, flashRecord);
          }
        } else if (typeof this.callbacks.onRawLine === 'function') {
          this.callbacks.onRawLine(line);
        }
        return;
      }

      var sample = this._parseLiveLine(line);
      if (sample) {
        if (typeof this.callbacks.onSample === 'function') {
          this.callbacks.onSample(sample);
        }
        return;
      }

      if (typeof this.callbacks.onRawLine === 'function') {
        this.callbacks.onRawLine(line);
      }
    }

    _parseLiveLine(line) {
      var parts = line.split(',');
      if (parts.length !== 4) {
        return null;
      }

      var adc = Number(parts[0].trim());
      var bpm = Number(parts[1].trim());
      var temp = Number(parts[2].trim());
      var status = Number(parts[3].trim());

      if (!this._isValidFields(adc, bpm, temp, status)) {
        return null;
      }

      return {
        adc: Math.round(adc),
        bpm: Math.round(bpm),
        temp: Number(temp.toFixed(1)),
        status: Math.round(status),
        raw: line,
        timestamp: Date.now()
      };
    }

    _parseFlashLine(line) {
      var parts = line.split(',');
      var offset = 0;
      if (parts.length === 5 && parts[0].trim() === 'F') {
        offset = 1;
      } else if (parts.length !== 4) {
        return null;
      }

      var adc = Number(parts[offset].trim());
      var bpm = Number(parts[offset + 1].trim());
      var temp = Number(parts[offset + 2].trim());
      var status = Number(parts[offset + 3].trim());

      if (!this._isValidFields(adc, bpm, temp, status)) {
        return null;
      }

      return {
        index: this.flashRecords.length + 1,
        adc: Math.round(adc),
        bpm: Math.round(bpm),
        temp: Number(temp.toFixed(1)),
        status: Math.round(status),
        raw: line
      };
    }

    _isValidFields(adc, bpm, temp, status) {
      if (
        !Number.isFinite(adc) ||
        !Number.isFinite(bpm) ||
        !Number.isFinite(temp) ||
        !Number.isFinite(status)
      ) {
        return false;
      }
      if (adc < 0 || adc > 1023) {
        return false;
      }
      if (bpm < 0 || bpm > 300) {
        return false;
      }
      if (status < 0 || status > 4) {
        return false;
      }
      return true;
    }
  }

  /**
   * Manages Web Serial API connection to Digilent Basys MX3 (UART4).
   * Uses raw ReadableStreamDefaultReader + TextDecoder instead of pipeTo(TextDecoderStream)
   * so abrupt USB disconnects can be cancelled and released cleanly without stream-lock hangs.
   */
  class SerialManager {
    constructor(options) {
      this.options = options || {};
      this.port = null;
      this.reader = null;
      this.readLoopPromise = null;
      this.decoder = null;
      this.connected = false;
      this.disconnecting = false;
      this.baudRate = 115200;

      this._onHardwareDisconnect = this._handleHardwareDisconnect.bind(this);
    }

    static isSupported() {
      return typeof global.navigator !== 'undefined' && 'serial' in global.navigator;
    }

    isConnected() {
      return this.connected;
    }

    async _delay(ms) {
      return new Promise(function (resolve) {
        setTimeout(resolve, ms);
      });
    }

    async _openPortWithRecovery(port, openOptions) {
      if (port.readable || port.writable) {
        try {
          await port.close();
        } catch (_closeErr) {
          // Ignore close error on stale port handle
        }
        await this._delay(150);
      }

      try {
        await port.open(openOptions);
      } catch (firstErr) {
        var msg = firstErr && firstErr.message ? firstErr.message : '';
        var transient =
          (firstErr && (firstErr.name === 'NetworkError' || firstErr.name === 'InvalidStateError')) ||
          msg.indexOf('Failed to open serial port') !== -1;

        if (!transient) {
          throw firstErr;
        }

        await this._delay(250);
        if (port.readable || port.writable) {
          try {
            await port.close();
          } catch (_closeErr2) {
            // Ignore retry close failure
          }
          await this._delay(100);
        }

        try {
          await port.open(openOptions);
        } catch (secondErr) {
          var secondMsg = secondErr && secondErr.message ? secondErr.message : '';
          if (
            (secondErr && secondErr.name === 'NetworkError') ||
            secondMsg.indexOf('Failed to open serial port') !== -1
          ) {
            throw new Error(
              'Impossibile aprire la porta seriale: è già occupata da un\'altra scheda di Chrome, da MPLAB X o da un\'altra app. Chiudi eventuali altre schede TruthMeter/monitor seriali (o scollega e ricollega il cavo USB) e seleziona "Basys MX3 UART".'
            );
          }
          throw secondErr;
        }
      }
    }

    async connect(baudRate) {
      if (!SerialManager.isSupported()) {
        throw new Error('Web Serial API non supportata in questo browser.');
      }
      if (this.connected) {
        return;
      }

      var parsedBaud = Number(baudRate) || 115200;
      this.baudRate = parsedBaud;

      var port = await global.navigator.serial.requestPort();
      try {
        await this._openPortWithRecovery(port, {
          baudRate: parsedBaud,
          dataBits: 8,
          stopBits: 1,
          parity: 'none',
          flowControl: 'none'
        });

        this.port = port;
        this.connected = true;
        this.disconnecting = false;
        this.decoder = new TextDecoder('utf-8', { stream: true });

        global.navigator.serial.addEventListener('disconnect', this._onHardwareDisconnect);
        this.readLoopPromise = this._startReadLoop();

        if (typeof this.options.onConnect === 'function') {
          this.options.onConnect({ baudRate: parsedBaud, portInfo: port.getInfo ? port.getInfo() : {} });
        }
      } catch (err) {
        this.port = null;
        this.connected = false;
        this.disconnecting = false;
        throw err;
      }
    }

    async sendCommand(char) {
      if (!this.connected || !this.port || !this.port.writable) {
        throw new Error('Porta seriale non connessa.');
      }
      if (typeof char !== 'string' || char.length !== 1 || !VALID_COMMANDS.has(char)) {
        throw new Error('Comando UART non valido: ' + String(char));
      }

      var writer = null;
      try {
        writer = this.port.writable.getWriter();
        var payload = new Uint8Array([char.charCodeAt(0)]);
        await writer.write(payload);
      } catch (err) {
        await this.disconnect('Errore di scrittura seriale: ' + err.message);
        throw err;
      } finally {
        if (writer) {
          try {
            writer.releaseLock();
          } catch (_e) {
            // Ignore release errors during teardown
          }
        }
      }
    }

    async sendRaw(text) {
      if (!this.connected || !this.port || !this.port.writable) {
        throw new Error('Porta seriale non connessa.');
      }
      if (typeof text !== 'string' || text.length === 0) {
        return;
      }

      var writer = null;
      try {
        writer = this.port.writable.getWriter();
        var encoder = new TextEncoder();
        await writer.write(encoder.encode(text));
      } catch (err) {
        await this.disconnect('Errore di scrittura seriale: ' + err.message);
        throw err;
      } finally {
        if (writer) {
          try {
            writer.releaseLock();
          } catch (_e) {
            // Ignore release errors during teardown
          }
        }
      }
    }

    async disconnect(reason) {
      if (this.disconnecting) {
        return;
      }
      if (!this.port && !this.connected) {
        return;
      }

      this.disconnecting = true;
      var wasConnected = this.connected;
      this.connected = false;

      if (SerialManager.isSupported()) {
        global.navigator.serial.removeEventListener('disconnect', this._onHardwareDisconnect);
      }

      // Cancel reader so the read loop exits promptly
      if (this.reader) {
        try {
          await this.reader.cancel();
        } catch (_e) {
          // Port may already be physically detached
        }
      }

      if (this.readLoopPromise) {
        try {
          await this.readLoopPromise;
        } catch (_e) {
          // Handled inside read loop
        }
        this.readLoopPromise = null;
      }

      if (this.port) {
        try {
          await this.port.close();
        } catch (_e) {
          // Ignore close errors if USB cable was already pulled
        }
        this.port = null;
      }

      // Flush remaining decoder bytes if any
      if (this.decoder && typeof this.options.onChunk === 'function') {
        try {
          var tail = this.decoder.decode();
          if (tail) {
            this.options.onChunk(tail);
          }
        } catch (_e) {
          // Ignore flush error
        }
      }
      this.decoder = null;
      this.disconnecting = false;

      if (wasConnected && typeof this.options.onDisconnect === 'function') {
        this.options.onDisconnect(reason || 'Disconnesso dall\'utente.');
      }
    }

    async _startReadLoop() {
      var port = this.port;
      if (!port || !port.readable) {
        return;
      }

      try {
        while (this.connected && port.readable) {
          this.reader = port.readable.getReader();
          try {
            while (this.connected) {
              var result = await this.reader.read();
              if (result.done) {
                break;
              }
              if (result.value && result.value.byteLength > 0) {
                var text = this.decoder.decode(result.value, { stream: true });
                if (text && typeof this.options.onChunk === 'function') {
                  this.options.onChunk(text);
                }
              }
            }
          } finally {
            if (this.reader) {
              try {
                this.reader.releaseLock();
              } catch (_e) {
                // Ignore
              }
              this.reader = null;
            }
          }
        }
      } catch (err) {
        if (!this.disconnecting && this.connected) {
          var msg = err && err.message ? err.message : 'Connessione USB interrotta.';
          if (typeof this.options.onError === 'function') {
            this.options.onError(msg);
          }
          // Trigger clean teardown without blocking UI
          setTimeout(() => {
            this.disconnect('Disconnessione improvvisa: ' + msg);
          }, 0);
        }
      }
    }

    _handleHardwareDisconnect(event) {
      if (this.port && event && event.target === this.port) {
        this.disconnect('Cavo USB scollegato.');
      }
    }
  }

  TruthMeter.UARTParser = UARTParser;
  TruthMeter.SerialManager = SerialManager;
})(window);
