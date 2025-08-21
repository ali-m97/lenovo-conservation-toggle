/* SPDX-License-Identifier: MIT */
'use strict';

import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import GObject from 'gi://GObject';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as QuickSettings from 'resource:///org/gnome/shell/ui/quickSettings.js';
import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';

const SYSFS_PATH = '/sys/bus/platform/drivers/ideapad_acpi/VPC2004:00/conservation_mode';
const HELPER = '/usr/libexec/lenovo-conservation-toggle';

function _readState() {
  try {
    const f = Gio.File.new_for_path(SYSFS_PATH);
    const [, bytes] = f.load_contents(null);
    return parseInt(new TextDecoder().decode(bytes).trim());
  } catch (e) {
    return 0;
  }
}

function _writeState(value) {
  try {
    Gio.Subprocess.new(
      ['pkexec', HELPER, 'set', String(value)],
      Gio.SubprocessFlags.NONE
    );
  } catch (e) {
    logError(e);
  }
}

const ConservationToggle = GObject.registerClass(
  class ConservationToggle extends QuickSettings.QuickToggle {
    _init() {
      super._init({
        title: 'Conservation Mode',
        subtitle: 'Limit battery to ~60%',
        iconName: 'battery-symbolic',
      });

      this.connect('clicked', () => this._toggle());
      this._sync();

      this._monitor = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 5, () => {
        this._sync();
        return GLib.SOURCE_CONTINUE;
      });
    }

    _toggle() {
      const cur = _readState();
      const next = cur === 1 ? 0 : 1;
      _writeState(next);
      GLib.timeout_add(GLib.PRIORITY_DEFAULT, 300, () => {
        this._sync();
        return GLib.SOURCE_REMOVE;
      });
    }

    _sync() {
      const state = _readState();
      this.checked = state === 1;
      this.subtitle = state === 1 ? 'Limited (~60%)' : 'Full (100%) allowed';
    }

    destroy() {
      if (this._monitor) {
        GLib.source_remove(this._monitor);
        this._monitor = 0;
      }
      super.destroy();
    }
  });

const ConservationIndicator = GObject.registerClass(
  class ConservationIndicator extends QuickSettings.SystemIndicator {
    _init() {
      super._init();

      this._indicator = this._addIndicator();
      this._indicator.icon_name = 'battery-symbolic';
      this._indicator.visible = false; // hide extra dot

      this._toggle = new ConservationToggle();
      this.quickSettingsItems.push(this._toggle);

      Main.panel.statusArea.quickSettings.addExternalIndicator(this);
    }

    destroy() {
      this.quickSettingsItems.forEach(i => i.destroy());
      super.destroy();
    }
  });

export default class ConservationExtension extends Extension {
  enable() {
    this._indicator = new ConservationIndicator();
  }

  disable() {
    this._indicator?.destroy();
    this._indicator = null;
  }
}
