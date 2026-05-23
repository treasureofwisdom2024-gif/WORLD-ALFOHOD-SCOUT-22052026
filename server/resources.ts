import fs from "fs";
import path from "path";

const RESOURCES_ROOT = path.join(process.cwd(), "public", "resources");
const INFOGRAPHICS_ROOT = path.join(RESOURCES_ROOT, "infographics");

export interface LocalResource {
  id: string;
  title: string;
  type: string;
  category: string;
  image: string;
  fileUrl: string;
  description: string;
}

export interface InfographicImage {
  id: string;
  title: string;
  url: string;      // browser-accessible URL e.g. /resources/infographics/FolderName/file.jpg
  filename: string;
}

export interface InfographicFolder {
  id: string;
  title: string;
  coverImage: string;
  imageCount: number;
  images: InfographicImage[];
}

/** Returns all infographic folders with their images */
export async function getInfographicFolders(): Promise<InfographicFolder[]> {
  if (!fs.existsSync(INFOGRAPHICS_ROOT)) return [];

  const IMAGE_RE = /\.(jpg|jpeg|png|webp|gif)$/i;
  const folders: InfographicFolder[] = [];

  const entries = fs.readdirSync(INFOGRAPHICS_ROOT, { withFileTypes: true });

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;

    const folderPath = path.join(INFOGRAPHICS_ROOT, entry.name);
    const files = fs.readdirSync(folderPath).filter(f => IMAGE_RE.test(f)).sort();

    if (files.length === 0) continue;

    const toUrl = (file: string) =>
      `/resources/infographics/${entry.name}/${file}`;

    const images: InfographicImage[] = files.map((file, i) => ({
      id: `img-${entry.name}-${i}`,
      title: path.parse(file).name,
      url: toUrl(file),
      filename: file,
    }));

    folders.push({
      id: `folder-${entry.name}`,
      title: entry.name,
      coverImage: images[0].url,
      imageCount: images.length,
      images,
    });
  }

  return folders;
}

export async function getLocalResources(): Promise<LocalResource[]> {
  if (!fs.existsSync(RESOURCES_ROOT)) return [];

  console.log(`Scanning resources root: ${RESOURCES_ROOT}`);
  const resources: LocalResource[] = [];
  const categoryMapping: Record<string, string> = {
    'infographics': 'infographic',
    'guides': 'guide',
    'booklets': 'booklet',
    'videos': 'video',
    'reports': 'report',
    'assets': 'visual'
  };

  const scanFolders = [
    { path: RESOURCES_ROOT, isCategory: true },
    { path: path.resolve(process.cwd(), "public/assets/images"), categoryName: 'assets' }
  ];

  for (const scanTarget of scanFolders) {
    if (!fs.existsSync(scanTarget.path)) continue;
    
    if (scanTarget.isCategory) {
      const categories = fs.readdirSync(scanTarget.path, { withFileTypes: true });
      for (const catDir of categories) {
        if (!catDir.isDirectory()) continue;
        scanCategory(path.join(scanTarget.path, catDir.name), catDir.name);
      }
    } else if (scanTarget.categoryName) {
      scanCategory(scanTarget.path, scanTarget.categoryName);
    }
  }

  function scanCategory(categoryPath: string, catName: string) {
    const items = fs.readdirSync(categoryPath, { withFileTypes: true });
    const type = categoryMapping[catName] || 'guide';

    for (const item of items) {
      if (item.isDirectory()) {
        const folderPath = path.join(categoryPath, item.name);
        const files = fs.readdirSync(folderPath);
        const imageFile = files.find(f => /\.(jpg|jpeg|png|webp|gif)$/i.test(f));
        const relativePath = path.relative(path.join(process.cwd(), "public"), folderPath).replace(/\\/g, '/');
        const imageUrl = imageFile ? `/${relativePath}/${imageFile}` : "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800";

        resources.push({
          id: `local-dir-${catName}-${item.name}`,
          title: item.name,
          type,
          category: type,
          image: imageUrl,
          fileUrl: `/${relativePath}`,
          description: `محتوى تعليمي من قسم ${catName}`
        });
      } else if (item.isFile() && /\.(jpg|jpeg|png|webp|gif)$/i.test(item.name)) {
        const relativePath = path.relative(path.join(process.cwd(), "public"), categoryPath).replace(/\\/g, '/');
        resources.push({
          id: `local-file-${catName}-${item.name}`,
          title: path.parse(item.name).name,
          type,
          category: type,
          image: `/${relativePath}/${item.name}`,
          fileUrl: `/${relativePath}/${item.name}`,
          description: `مورد بصري من قسم ${catName}`
        });
      }
    }
  }

  console.log(`Total local resources discovered: ${resources.length}`);
  return resources;
}
