# Lenovo Conservation Toggle

A GNOME Shell Quick Settings toggle to enable or disable **Lenovo Conservation Mode**.  
When enabled, the battery charges only up to ~60% to extend battery lifespan.  
When disabled, the battery charges fully to 100%.

---

## Installation

1. **Verify sysfs path**

   On most Lenovo laptops the conservation mode is exposed at:

   ```
   /sys/bus/platform/drivers/ideapad_acpi/VPC2004:00/conservation_mode
   ```

   Check your system with:

   ```bash
   cat /sys/bus/platform/drivers/ideapad_acpi/*/conservation_mode
   ```

   If the file exists and returns `0` or `1`, it is correct.  
   Otherwise, edit path in `extension/extension.js` and  `helper/lenovo-conservation-toggle` to match your system.

2. **Install**

   Run the installer:

   ```bash
   chmod +x install.sh
   ./install.sh
   ```

3. **Enable the extension**

   ```bash
   gnome-extensions enable lenovo-conservation-toggle@mirabbasi
   ```

4. **Reload GNOME Shell**

    - On **Xorg**: press `Alt+F2`, type `r`, then Enter
    - On **Wayland**: log out and log back in

---

## Usage

- Open the GNOME Quick Settings menu.
- Toggle **Conservation Mode** on/off:
    - **On (1):** battery limited to ~60%
    - **Off (0):** battery charges fully to 100%

---