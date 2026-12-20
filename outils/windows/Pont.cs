// C# 5 / .NET Framework 4.8, Windows x64. No service, startup entry or elevation.
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Security.Cryptography;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using System.Reflection;

[assembly: AssemblyTitle("Tripudium · Pont IA")]
[assembly: AssemblyProduct("Tripudium")]
[assembly: AssemblyDescription("Connexion locale des agents de Tripudium")]
[assembly: AssemblyVersion("1.0.0.0")]

namespace Tripudium {
    public sealed class Report {
        public string state { get; set; }
        public long last { get; set; }
        public bool engine { get; set; }
        public bool ollama { get; set; }
        public bool subscriptions { get; set; }
        public bool api { get; set; }
    }

    sealed class BridgeWindow : Form {
        const string Local = "http://127.0.0.1:17856/?live=1#pont";
        const string Hosted = "https://decarvalhoe.github.io/tripudium/?live=1#pont";
        static readonly Color Lime = Color.FromArgb(194, 250, 112);
        static readonly Color Muted = Color.FromArgb(171, 184, 197);
        static readonly Color Card = Color.FromArgb(33, 40, 49);
        static readonly Color Alert = Color.FromArgb(255, 185, 115);
        readonly Label headline, detail, engine, local, accounts, api;
        readonly Button studio, online, toggle, relays, key;
        readonly JavaScriptSerializer json = new JavaScriptSerializer { MaxJsonLength = 1024 };
        Process worker;
        string filename, failure;
        bool stopping, closing;

        [STAThread]
        static void Main() {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new BridgeWindow());
        }

        Label TextLine(string caption, int x, int y, int width, int height, Color color, float size, bool bold) {
            var item = new Label {
                Text = caption, ForeColor = color, TextAlign = ContentAlignment.MiddleLeft,
                Font = new Font("Segoe UI", size, bold ? FontStyle.Bold : FontStyle.Regular),
                AutoSize = false, UseMnemonic = false
            };
            item.SetBounds(x, y, width, height);
            Controls.Add(item);
            return item;
        }
        Label Row(string caption, int y) {
            var name = TextLine("    " + caption, 26, y, 246, 42, Color.White, 10, false);
            name.BackColor = Card;
            var value = TextLine("—", 272, y, 302, 42, Muted, 10, true);
            value.BackColor = Card;
            return value;
        }
        Button ActionButton(string caption, int x, int y, int width, bool primary, EventHandler handler) {
            var item = new Button {
                Text = caption, FlatStyle = FlatStyle.Flat, UseVisualStyleBackColor = false,
                BackColor = primary ? Lime : Card, ForeColor = primary ? BackColor : Color.White,
                Font = new Font("Segoe UI", 10, FontStyle.Bold), Cursor = Cursors.Hand
            };
            item.FlatAppearance.BorderSize = 0;
            item.SetBounds(x, y, width, 42);
            item.Click += handler;
            Controls.Add(item);
            return item;
        }

        BridgeWindow() {
            SuspendLayout();
            Text = "Tripudium · Pont IA";
            BackColor = Color.FromArgb(16, 21, 27);
            ForeColor = Color.White;
            AutoScaleMode = AutoScaleMode.Dpi;
            AutoScaleDimensions = new SizeF(96, 96);
            ClientSize = new Size(600, 512);
            FormBorderStyle = FormBorderStyle.FixedSingle;
            MaximizeBox = false;
            StartPosition = FormStartPosition.CenterScreen;
            TextLine("TRIPUDIUM    /    PONT IA", 26, 14, 300, 25, Lime, 10, true);
            TextLine("LOCAL    127.0.0.1  ·  17856", 375, 14, 209, 25, Muted, 9, false);
            headline = TextLine("Ouverture du pont…", 24, 48, 556, 40, Color.White, 19, true);
            detail = TextLine("", 26, 90, 550, 42, Muted, 10, false);
            engine = Row("Moteur Ollama", 146);
            local = Row("Relais local", 191);
            accounts = Row("Relais abonnements", 236);
            api = Row("Relais Claude API", 281);
            studio = ActionButton("Studio local", 26, 342, 164, true, (s, e) => OpenStudio(Local));
            online = ActionButton("GitHub Pages", 200, 342, 162, false, (s, e) => OpenStudio(Hosted));
            relays = ActionButton("Vérifier les relais", 372, 342, 202, false, (s, e) => Send("start"));
            toggle = ActionButton("Arrêter le pont", 26, 394, 192, false, (s, e) => {
                if (worker == null) StartBridge(); else StopBridge();
            });
            key = ActionButton("Choisir un fichier de clé Claude…", 228, 394, 346, false, ChooseKey);
            TextLine("Garde cette fenêtre ouverte pendant le mix. Les autorisations se règlent dans Composition → Agent. Arrête le pont pour changer le fichier de clé.", 26, 448, 550, 49, Muted, 9, false);
            Shown += (s, e) => StartBridge();
            FormClosing += (s, e) => { closing = true; StopBridge(); };
            ResumeLayout(false);
        }

        void ChooseKey(object sender, EventArgs e) {
            if (worker != null) return;
            if (filename != null) {
                filename = null;
                key.Text = "Choisir un fichier de clé Claude…";
                return;
            }
            using (var dialog = new OpenFileDialog {
                Title = "Clé Claude API pour cette ouverture du pont", CheckFileExists = true,
                Filter = "Fichier texte (*.txt)|*.txt", RestoreDirectory = true
            }) {
                if (dialog.ShowDialog(this) != DialogResult.OK) return;
                filename = dialog.FileName;
                key.Text = "Retirer le fichier de clé Claude";
            }
        }
        void OpenStudio(string url) {
            try { Process.Start(new ProcessStartInfo(url) { UseShellExecute = true }); }
            catch { detail.Text = "Ouvre le studio dans ton navigateur.  " + url; }
        }

        void ControlsFor(bool listening) {
            studio.Enabled = online.Enabled = relays.Enabled = listening && !stopping;
            key.Enabled = worker == null;
            toggle.Enabled = !stopping;
            toggle.Text = worker == null ? "Démarrer le pont" : "Arrêter le pont";
        }

        void Send(string message) {
            if (worker == null) return;
            try { worker.StandardInput.WriteLine(message); worker.StandardInput.Flush(); }
            catch (IOException) { detail.Text = "Le pont ne répond plus."; }
            catch (InvalidOperationException) { detail.Text = "Le pont est fermé."; }
        }
        void StopBridge() {
            if (worker == null || stopping) return;
            stopping = true;
            ControlsFor(false);
            headline.Text = "Fermeture du pont…";
            Send("stop");
            try { worker.StandardInput.Close(); } catch (IOException) { }
            catch (InvalidOperationException) { }
        }

        static bool CheckPackage(string root) {
            using (var digest = SHA256.Create()) {
                // The signed executable binds the exact HTML and Node sources.
                foreach (var file in Distribution.Files) {
                    using (var stream = File.OpenRead(Path.Combine(root, file.Key))) {
                        var hash = BitConverter.ToString(digest.ComputeHash(stream)).Replace("-", "");
                        if (hash != file.Value) return false;
                    }
                }
                return true;
            }
        }

        void OnUi(Process owner, Action update) {
            if (closing || IsDisposed) return;
            try {
                BeginInvoke(new Action(() => {
                    if (!closing && worker == owner) update();
                }));
            } catch (InvalidOperationException) { }
        }

        void StartBridge() {
            if (worker != null || closing) return;
            string root = AppDomain.CurrentDomain.BaseDirectory;
            string node = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "nodejs", "node.exe");
            failure = null;
            headline.Text = "Ouverture du pont…";
            detail.Text = "Vérification des fichiers du studio…";
            try {
                if (!CheckPackage(root)) {
                    Finished("Le contenu du dossier a changé. Récupère le paquet signé complet.");
                    return;
                }
                if (!File.Exists(node) || FileVersionInfo.GetVersionInfo(node).FileMajorPart < 22) {
                    Finished("Installe Node.js 22 ou plus récent pour Windows x64 dans Program Files.");
                    return;
                }
                string args = "\"src\\bureau.cjs\"";
                if (filename != null) args += " --claude \"" + filename + "\"";
                var start = new ProcessStartInfo(node, args) {
                    WorkingDirectory = root, UseShellExecute = false,
                    RedirectStandardInput = true, RedirectStandardOutput = true, RedirectStandardError = true,
                    // This visible form owns all I/O, including the stop button.
                    CreateNoWindow = true
                };
                foreach (string name in new [] { "NODE_OPTIONS", "NODE_PATH" })
                    start.EnvironmentVariables.Remove(name);
                var child = new Process { StartInfo = start, EnableRaisingEvents = true };
                child.OutputDataReceived += (s, e) => {
                    string line = e.Data;
                    if (line != null && line.Length <= 1024 && line.StartsWith("{"))
                        OnUi(child, () => UpdateStatus(line));
                };
                child.ErrorDataReceived += (s, e) => {
                    if (e.Data != null) OnUi(child, () => detail.Text = "Vérifie les ports et la configuration du pont.");
                };
                child.Exited += (s, e) => OnUi(child, () => Finished(stopping ? null :
                    (failure ?? "Le processus du pont s’est arrêté. Vérifie le port 17856 et Node.js.")));
                worker = child;
                ControlsFor(false);
                if (!child.Start()) throw new InvalidOperationException();
                child.BeginOutputReadLine();
                child.BeginErrorReadLine();
            } catch (Exception) {
                if (worker != null) StopBridge();
                Finished("Ouverture impossible. Vérifie le dossier signé et l’installation de Node.js.");
            }
        }

        void Finished(string reason) {
            if (worker != null) worker.Dispose();
            worker = null;
            stopping = false;
            ControlsFor(false);
            headline.Text = reason == null ? "Pont arrêté" : "Pont indisponible";
            detail.Text = reason ?? "Le studio peut continuer le mix en autonome.";
            foreach (var item in new [] { engine, local, accounts, api }) {
                item.Text = "—";
                item.ForeColor = Muted;
            }
        }
        void ShowRelay(Label label, bool running, bool needed) {
            label.Text = running ? "En écoute" : needed ? "À vérifier" : "En attente du mix";
            label.ForeColor = running ? Lime : needed ? Alert : Muted;
        }
        void UpdateStatus(string text) {
            if (stopping) return;
            Report row;
            try { row = json.Deserialize<Report>(text); }
            catch { return; }
            if (row == null) return;
            if (row.state == "retry") {
                detail.Text = "Relance incomplète. Vérifie les ports des relais.";
                return;
            }
            if (row.state != "listening") {
                failure = row.state == "busy" ? "Le port 17856 est occupé. Vérifie si un pont est déjà ouvert." :
                    "Le pont local n’a pas pu ouvrir le port 17856.";
                return;
            }
            ControlsFor(true);
            bool requested = row.last > 0;
            bool ready = row.ollama && row.subscriptions && (filename == null || row.api);
            headline.Text = !requested ? "En attente du mix" : ready ? "Relais ouverts" : "Connexion partielle";
            detail.Text = requested ? "Dernière demande à " +
                DateTimeOffset.FromUnixTimeMilliseconds(row.last).ToLocalTime().ToString("HH:mm:ss") +
                ".  Vérifie le modèle actif dans Composition → Agent." :
                "Ouvre un studio et lance un mix. Le pont respecte ton choix de connexion.";
            engine.Text = row.engine ? "Modèle local détecté" : "Moteur ou modèle absent";
            engine.ForeColor = row.engine ? Lime : Alert;
            ShowRelay(local, row.ollama, requested);
            ShowRelay(accounts, row.subscriptions, requested);
            ShowRelay(api, row.api, requested && filename != null);
            if (!row.api && filename == null) api.Text = "Facultatif · sans clé";
        }
    }
}
