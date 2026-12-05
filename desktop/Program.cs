using System.Diagnostics;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace LowbarCalculator;

internal static class Program
{
    internal const string Title = "Calculateur Lowbar Legends";

    /// <summary>Hote virtuel : donne une vraie origine https, donc un localStorage stable.</summary>
    internal const string VirtualHost = "lowbar.calculateur";

    internal static string DataRoot { get; } = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "LowbarCalculator");

    [STAThread]
    private static void Main()
    {
        ApplicationConfiguration.Initialize();
        Application.SetUnhandledExceptionMode(UnhandledExceptionMode.CatchException);
        Application.ThreadException += (_, e) => Fail(e.Exception);
        AppDomain.CurrentDomain.UnhandledException += (_, e) => Fail(e.ExceptionObject as Exception);

        if (!WebView2Runtime.IsInstalled(out var runtimeError))
        {
            OfferRuntimeDownload(runtimeError);
            return;
        }

        Application.Run(new MainForm());
    }

    private static void Fail(Exception? ex)
    {
        MessageBox.Show(
            "Une erreur a interrompu l'application.\n\n" + (ex?.Message ?? "Erreur inconnue"),
            Title, MessageBoxButtons.OK, MessageBoxIcon.Error);
        Environment.Exit(1);
    }

    private static void OfferRuntimeDownload(string reason)
    {
        var r = MessageBox.Show(
            "Cette application a besoin du composant Microsoft Edge WebView2, qui n'est pas installe sur ce PC.\n\n" +
            "Veux-tu ouvrir la page de telechargement (gratuite, chez Microsoft) ?\n\n" +
            "Detail : " + reason,
            Title, MessageBoxButtons.YesNo, MessageBoxIcon.Warning);
        if (r == DialogResult.Yes)
            OpenExternally("https://developer.microsoft.com/microsoft-edge/webview2/");
    }

    internal static void OpenExternally(string url)
    {
        try { Process.Start(new ProcessStartInfo(url) { UseShellExecute = true }); }
        catch { /* rien a faire si aucun navigateur n'est associe */ }
    }
}

internal static class WebView2Runtime
{
    internal static bool IsInstalled(out string error)
    {
        try
        {
            var v = CoreWebView2Environment.GetAvailableBrowserVersionString();
            if (string.IsNullOrEmpty(v)) { error = "Version introuvable."; return false; }
            error = "";
            return true;
        }
        catch (Exception ex) { error = ex.Message; return false; }
    }
}

/// <summary>Deballe la page embarquee dans un dossier local, une seule fois par version.</summary>
internal static class WebAssets
{
    private const string Prefix = "web/";

    internal static string Unpack()
    {
        var asm = Assembly.GetExecutingAssembly();
        var names = asm.GetManifestResourceNames()
                       .Where(n => n.StartsWith(Prefix, StringComparison.Ordinal))
                       .OrderBy(n => n, StringComparer.Ordinal)
                       .ToArray();
        if (names.Length == 0)
            throw new InvalidOperationException("La page n'a pas ete embarquee dans l'executable.");

        var stamp = Fingerprint(asm, names);
        var dir = Path.Combine(Program.DataRoot, "app", stamp);
        var done = Path.Combine(dir, ".ok");
        if (File.Exists(done)) return dir;

        if (Directory.Exists(dir)) Directory.Delete(dir, recursive: true);
        Directory.CreateDirectory(dir);

        foreach (var name in names)
        {
            var rel = name[Prefix.Length..];
            var path = Path.Combine(dir, rel.Replace('/', Path.DirectorySeparatorChar));
            Directory.CreateDirectory(Path.GetDirectoryName(path)!);
            using var src = asm.GetManifestResourceStream(name)!;
            using var dst = File.Create(path);
            src.CopyTo(dst);
        }

        File.WriteAllText(done, stamp);
        PruneOldVersions(Path.Combine(Program.DataRoot, "app"), keep: stamp);
        return dir;
    }

    private static string Fingerprint(Assembly asm, string[] names)
    {
        using var buf = new MemoryStream();
        foreach (var name in names)
        {
            buf.Write(Encoding.UTF8.GetBytes(name));
            using var s = asm.GetManifestResourceStream(name)!;
            buf.Write(BitConverter.GetBytes(s.Length));
        }
        return Convert.ToHexString(SHA256.HashData(buf.ToArray()))[..16].ToLowerInvariant();
    }

    private static void PruneOldVersions(string root, string keep)
    {
        try
        {
            foreach (var d in Directory.GetDirectories(root))
                if (!string.Equals(Path.GetFileName(d), keep, StringComparison.OrdinalIgnoreCase))
                    Directory.Delete(d, recursive: true);
        }
        catch { /* un vieux dossier verrouille n'est pas un probleme */ }
    }
}

/// <summary>Position, taille et zoom de la fenetre, gardes entre deux lancements.</summary>
internal sealed class AppSettings
{
    public int X { get; set; } = -1;
    public int Y { get; set; } = -1;
    public int W { get; set; } = 1280;
    public int H { get; set; } = 860;
    public bool Max { get; set; }
    public double Zoom { get; set; } = 1.0;

    private static string FilePath => Path.Combine(Program.DataRoot, "window.json");

    internal static AppSettings Load()
    {
        try
        {
            if (File.Exists(FilePath))
                return JsonSerializer.Deserialize<AppSettings>(File.ReadAllText(FilePath)) ?? new AppSettings();
        }
        catch { /* reglages illisibles : on repart des valeurs par defaut */ }
        return new AppSettings();
    }

    internal void Save()
    {
        try
        {
            Directory.CreateDirectory(Program.DataRoot);
            File.WriteAllText(FilePath, JsonSerializer.Serialize(this));
        }
        catch { /* sans gravite */ }
    }
}

internal sealed class MainForm : Form
{
    private readonly WebView2 _web = new() { Dock = DockStyle.Fill };
    private readonly AppSettings _cfg = AppSettings.Load();
    private readonly Label _splash;

    internal MainForm()
    {
        Text = Program.Title;
        MinimumSize = new Size(820, 560);
        BackColor = Color.FromArgb(13, 15, 20);
        StartPosition = FormStartPosition.Manual;
        try { Icon = Icon.ExtractAssociatedIcon(Environment.ProcessPath!); } catch { /* icone optionnelle */ }

        ApplySavedBounds();

        _splash = new Label
        {
            Dock = DockStyle.Fill,
            Text = "Chargement...",
            TextAlign = ContentAlignment.MiddleCenter,
            ForeColor = Color.FromArgb(232, 182, 76),
            BackColor = Color.FromArgb(13, 15, 20),
            Font = new Font("Segoe UI", 11f),
        };

        Controls.Add(_web);
        Controls.Add(_splash);
        _splash.BringToFront();

        Load += async (_, _) => await StartWebViewAsync();
        FormClosing += (_, _) => SaveSettings();
    }

    private void ApplySavedBounds()
    {
        var w = Math.Max(MinimumSize.Width, _cfg.W);
        var h = Math.Max(MinimumSize.Height, _cfg.H);
        var visible = Screen.AllScreens.Any(s => s.WorkingArea.IntersectsWith(new Rectangle(_cfg.X, _cfg.Y, w, h)));

        if (_cfg.X >= 0 && visible)
        {
            Location = new Point(_cfg.X, _cfg.Y);
            Size = new Size(w, h);
        }
        else
        {
            var area = Screen.PrimaryScreen?.WorkingArea ?? new Rectangle(0, 0, 1280, 860);
            Size = new Size(Math.Min(w, area.Width - 40), Math.Min(h, area.Height - 40));
            Location = new Point(area.X + (area.Width - Width) / 2, area.Y + (area.Height - Height) / 2);
        }
        if (_cfg.Max) WindowState = FormWindowState.Maximized;
    }

    private void SaveSettings()
    {
        if (FormBorderStyle != FormBorderStyle.None)
        {
            _cfg.Max = WindowState == FormWindowState.Maximized;
            var b = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
            _cfg.X = b.X; _cfg.Y = b.Y; _cfg.W = b.Width; _cfg.H = b.Height;
        }
        try { if (_web.CoreWebView2 is not null) _cfg.Zoom = _web.ZoomFactor; } catch { }
        _cfg.Save();
    }

    private async Task StartWebViewAsync()
    {
        string appDir;
        try { appDir = WebAssets.Unpack(); }
        catch (Exception ex)
        {
            _splash.Text = "Impossible de preparer la page.\n" + ex.Message;
            return;
        }

        CoreWebView2Environment env;
        try
        {
            env = await CoreWebView2Environment.CreateAsync(
                browserExecutableFolder: null,
                userDataFolder: Path.Combine(Program.DataRoot, "webview2"),
                options: new CoreWebView2EnvironmentOptions { Language = "fr" });
            await _web.EnsureCoreWebView2Async(env);
        }
        catch (Exception ex)
        {
            _splash.Text = "WebView2 n'a pas pu demarrer.\n" + ex.Message;
            return;
        }

        var core = _web.CoreWebView2;

        core.SetVirtualHostNameToFolderMapping(
            Program.VirtualHost, appDir, CoreWebView2HostResourceAccessKind.Allow);

        var s = core.Settings;
        s.AreDefaultContextMenusEnabled = true;
        s.AreDevToolsEnabled = true;
        s.IsStatusBarEnabled = false;
        s.IsSwipeNavigationEnabled = false;
        s.IsGeneralAutofillEnabled = false;
        s.IsPasswordAutosaveEnabled = false;

        // Les liens externes partent dans le navigateur par defaut, pas dans l'appli.
        core.NewWindowRequested += (_, e) =>
        {
            e.Handled = true;
            if (IsExternal(e.Uri)) Program.OpenExternally(e.Uri);
        };
        core.NavigationStarting += (_, e) =>
        {
            if (!IsExternal(e.Uri)) return;
            e.Cancel = true;
            Program.OpenExternally(e.Uri);
        };
        core.DocumentTitleChanged += (_, _) =>
            Text = string.IsNullOrWhiteSpace(core.DocumentTitle) ? Program.Title : core.DocumentTitle;
        core.ContainsFullScreenElementChanged += (_, _) =>
            SetFullScreen(core.ContainsFullScreenElement);
        core.NavigationCompleted += (_, _) => { _splash.Visible = false; _web.Focus(); };

        // F5, F12 et Ctrl +/-/0 sont geres par WebView2 lui-meme ; F11 ne l'est pas.
        core.WebMessageReceived += (_, e) =>
        {
            switch (e.TryGetWebMessageAsString())
            {
                case "toggle-fullscreen": SetFullScreen(FormBorderStyle != FormBorderStyle.None); break;
                case "exit-fullscreen": SetFullScreen(false); break;
            }
        };
        await core.AddScriptToExecuteOnDocumentCreatedAsync(FullScreenKeyScript);

        try { _web.ZoomFactor = Math.Clamp(_cfg.Zoom, 0.5, 3.0); } catch { }

        core.Navigate($"https://{Program.VirtualHost}/index.html");
    }

    private static bool IsExternal(string uri) =>
        Uri.TryCreate(uri, UriKind.Absolute, out var u) &&
        !u.Host.Equals(Program.VirtualHost, StringComparison.OrdinalIgnoreCase) &&
        (u.Scheme == Uri.UriSchemeHttp || u.Scheme == Uri.UriSchemeHttps || u.Scheme == Uri.UriSchemeMailto);

    /// <summary>F11 bascule le plein ecran ; Echap en sort. La page previent l'hote.</summary>
    private const string FullScreenKeyScript = """
        window.addEventListener('keydown', e => {
          const post = m => window.chrome?.webview?.postMessage(m);
          // Echap garde son role dans la page : l'hote l'ignore hors plein ecran.
          if (e.key === 'F11') { e.preventDefault(); post('toggle-fullscreen'); }
          else if (e.key === 'Escape' && !document.fullscreenElement) post('exit-fullscreen');
        }, true);
        """;

    private void SetFullScreen(bool on)
    {
        if (on == (FormBorderStyle == FormBorderStyle.None)) return;

        if (on)
        {
            _cfg.Max = WindowState == FormWindowState.Maximized;
            var b = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
            _cfg.X = b.X; _cfg.Y = b.Y; _cfg.W = b.Width; _cfg.H = b.Height;

            WindowState = FormWindowState.Normal;
            FormBorderStyle = FormBorderStyle.None;
            WindowState = FormWindowState.Maximized;
        }
        else
        {
            WindowState = FormWindowState.Normal;
            FormBorderStyle = FormBorderStyle.Sizable;
            Bounds = new Rectangle(_cfg.X, _cfg.Y, _cfg.W, _cfg.H);
            if (_cfg.Max) WindowState = FormWindowState.Maximized;
        }
    }
}
