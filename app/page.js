import Link from 'next/link';
import { getAllArticles } from '@/lib/articles';
import { FaGithub, FaLinkedin, FaReddit, FaYoutube, FaGamepad, FaBrain } from 'react-icons/fa';

export default function Home() {
  const articles = getAllArticles();

  return (
    <main className="container">
      <header className="header">
        <div className="profile-section">
          <img src="/pic.png" alt="Yannis Bendi-Ouis" className="profile-pic" />
          <h1 className="name-title">Yannis Bendi-Ouis</h1>
          <h2 className="title">&lt;Naowak /&gt;</h2>
          <p className="subtitle">Doctorant en IA / Neurosciences Computationnelles à l'Inria dans l'équipe Mnemosyne.</p>

          <div className="social-links">
            <a href="https://github.com/naowak" target="_blank" rel="noopener noreferrer" className="social-badge" title="GitHub">
              <FaGithub /> <span>GitHub</span>
            </a>
            <a href="https://linkedin.com/in/yannis-bendi-ouis" target="_blank" rel="noopener noreferrer" className="social-badge" title="LinkedIn">
              <FaLinkedin /> <span>LinkedIn</span>
            </a>
            <a href="https://reddit.com/user/naowak" target="_blank" rel="noopener noreferrer" className="social-badge" title="Reddit">
              <FaReddit /> <span>Reddit</span>
            </a>
            <a href="https://youtube.com/@Naowak" target="_blank" rel="noopener noreferrer" className="social-badge" title="YouTube">
              <FaYoutube /> <span>YouTube</span>
            </a>
          </div>

          <div className="games-section">
            <span className="games-label">Mini jeux :</span>
            <a href="https://kuiz.naowak.fr" target="_blank" rel="noopener noreferrer" className="game-link" title="Kuiz">
              <FaGamepad /> <span>Kuiz</span>
            </a>
            <span className="separator">•</span>
            <a href="https://enigma.naowak.fr" target="_blank" rel="noopener noreferrer" className="game-link" title="Enigma">
              <FaBrain /> <span>Enigma</span>
            </a>
          </div>
        </div>
      </header>

      <div className="grid">
        {articles.map((article) => (
          <Link href={`/${article.slug}`} key={article.slug} className="card">
            {article.image ? (
              <img src={article.image} alt={article.title} className="card-image" />
            ) : (
              <div className="card-image" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                Pas d'aperçu
              </div>
            )}
            <div className="card-content">
              <h2 className="card-title">{article.title}</h2>
              <p className="card-date">{article.date}</p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
