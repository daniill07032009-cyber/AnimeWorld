import './globals.css';

export const metadata = {
  title: 'AnimeWorld — мир аниме',
  description: 'Исследуй каталог аниме, открывай новые истории и собирай личный список.'
};

export default function RootLayout({ children }) {
  return <html lang="ru"><body>{children}</body></html>;
}
