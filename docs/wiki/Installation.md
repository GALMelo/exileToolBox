# Installation

> Português: [Instalação](Instalacao)

Always download from the official **[Releases](https://github.com/GALMelo/exileToolBox/releases/latest)** page.
Each release lists the SHA-256 of its files at the bottom, if you want to verify your download.

## Windows (10 and 11)

Pick one of the two:

| File | For |
|---|---|
| `Exile-Toolbox-<version>-portatil.exe` | No install needed: download and run. Works from a USB stick. |
| `Exile-Toolbox-<version>-instalador.exe` | Installs the app with a Start menu shortcut and an uninstaller. |

**First run:** Windows may show "Windows protected your PC" (SmartScreen) because the EXE is not digitally signed
yet. Click **More info → Run anyway**. Code signing through SignPath Foundation is in progress.

**Requirement:** the app uses Microsoft **WebView2**, which ships with Windows 10 and 11. On a very old or freshly
installed Windows without updates, use the **installer**, which downloads WebView2 if it is missing.

### Updating

- **Portable:** download the new EXE and delete the old one.
- **Installer:** run the new version's installer over the old one.

Your data (favorites, trade groups, appearances and settings) is stored by Windows and carries over to the new
version in both cases.

## Linux

Built on Ubuntu 22.04; runs on current **x86_64** distributions.

| File | For |
|---|---|
| `Exile-Toolbox-<version>-linux-x86_64.AppImage` | **Portable**, any distribution. |
| `Exile-Toolbox-<version>-linux-amd64.deb` | Ubuntu, Debian, Linux Mint, Pop!_OS. |
| `Exile-Toolbox-<version>-linux-x86_64.rpm` | Fedora, openSUSE. |

### AppImage

```bash
chmod +x Exile-Toolbox-*-linux-x86_64.AppImage
./Exile-Toolbox-*-linux-x86_64.AppImage
```

If it does not start on Ubuntu 22.04 or newer, FUSE 2 is missing:

```bash
sudo apt install libfuse2      # Ubuntu 22.04
sudo apt install libfuse2t64   # Ubuntu 24.04 or newer
```

### .deb and .rpm

```bash
sudo apt install ./Exile-Toolbox-*-linux-amd64.deb      # Ubuntu, Debian, Mint
sudo dnf install ./Exile-Toolbox-*-linux-x86_64.rpm     # Fedora
```

### Linux notes

- **Filters:** the app looks for `My Games/Path of Exile` inside Steam (Proton, including the Flatpak and Snap
  versions) and Wine/Lutris prefixes. If it is not found, pick the folder in the [Filters](Filters) tab.
- **Tray:** on desktops without a system tray (such as plain GNOME), install the **AppIndicator** extension.
  Without it, launch the app again to show the window. On Linux, use the tray icon menu (**Open** / **Quit**).
- **Shortcut to open** (Ctrl + Space): Windows only for now.

## The app stays in the tray

Closing the window with **X** does not quit the app: it keeps running next to the clock (system tray).
- Click the icon to open it again, or use the [shortcut](Settings#shortcut-to-open) **Ctrl + Space** in game.
- To quit, right-click the icon → **Quit**.
- On Windows 11 the icon may be hidden under the **^** arrow on the taskbar. Drag it out to keep it visible.
- Launching the app again does not start a second copy: it brings back the existing window.
