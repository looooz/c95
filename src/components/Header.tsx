import { Terminal, Github, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';

export const Header = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="border-b border-terminal-border bg-terminal-panel">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-terminal-bg flex items-center justify-center border border-terminal-text/30">
              <Terminal className="w-6 h-6 text-terminal-text" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-terminal-text font-mono tracking-wider">
                ASCII<span className="text-terminal-accent">_</span>ART
              </h1>
              <p className="text-xs text-terminal-text/60 font-mono">
                &gt; Image to ASCII Converter v1.0
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={toggleTheme}
              className="w-9 h-9 rounded border border-terminal-border bg-terminal-bg flex items-center justify-center text-terminal-text/70 hover:text-terminal-text hover:border-terminal-text/50 transition-all"
              aria-label="切换主题"
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 rounded border border-terminal-border bg-terminal-bg flex items-center justify-center text-terminal-text/70 hover:text-terminal-text hover:border-terminal-text/50 transition-all"
              aria-label="GitHub"
            >
              <Github className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
};
