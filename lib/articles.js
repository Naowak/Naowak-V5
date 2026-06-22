import fs from 'fs';
import path from 'path';
import { compareDate } from './date';

const articlesDirectory = path.join(process.cwd(), 'public/articles');

// Alias map to resolve typos or legacy slugs
export const slugAliases = {
  'overton-dashoard': 'overton-dashboard'
};

export function getAllArticles() {
  if (!fs.existsSync(articlesDirectory)) {
    return [];
  }

  const folders = fs.readdirSync(articlesDirectory, { withFileTypes: true })
    .filter(dirent => dirent.isDirectory())
    .map(dirent => dirent.name);

  const articles = folders.map(folder => {
    const configPath = path.join(articlesDirectory, folder, 'config.json');
    let config = {};
    if (fs.existsSync(configPath)) {
      const fileContents = fs.readFileSync(configPath, 'utf8');
      try {
        config = JSON.parse(fileContents);
      } catch (e) {
        console.error(`Error parsing config for ${folder}:`, e);
      }
    }
    
    // Check if preview image exists
    const previewPath = path.join(articlesDirectory, folder, 'preview.png');
    const hasPreview = fs.existsSync(previewPath);
    
    return {
      slug: folder,
      title: config.title || folder,
      date: config.date || '',
      image: hasPreview ? `/articles/${folder}/preview.png` : null,
      ...config,
    };
  });

  return articles.sort((a, b) => compareDate(a.date, b.date));
}

export function getArticleData(slug) {
  const actualSlug = slugAliases[slug] || slug;
  const folderPath = path.join(articlesDirectory, actualSlug);
  if (!fs.existsSync(folderPath)) return null;

  const configPath = path.join(folderPath, 'config.json');
  const markdownPath = path.join(folderPath, 'markdown.txt');

  let config = {};
  if (fs.existsSync(configPath)) {
      const fileContents = fs.readFileSync(configPath, 'utf8');
      try {
        config = JSON.parse(fileContents);
      } catch (e) {
        console.error(`Error parsing config for ${actualSlug}:`, e);
      }
  }

  let content = '';
  if (fs.existsSync(markdownPath)) {
      content = fs.readFileSync(markdownPath, 'utf8');
  }

  return {
    slug: actualSlug, // Returns the actual folder slug so images resolve correctly
    title: config.title || actualSlug,
    date: config.date || '',
    content
  };
}
