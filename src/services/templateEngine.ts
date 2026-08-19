export interface TemplateContext {
  filename?: string;
  channelName?: string;
  category?: string;
  date?: string;
  year?: string;
  folderName?: string;
}

/**
 * Interpolates template strings with dynamic context variables:
 * - {{filename}} or {{fileName}}: Base video filename without extension
 * - {{date}}: Current formatted date (e.g. "Aug 19, 2026")
 * - {{year}}: Current year (e.g. "2026")
 * - {{channel_name}} or {{channelName}}: Name of connected YouTube channel
 * - {{category}}: YouTube category title
 * - {{folder}}: Google Drive source folder name
 */
export function renderTemplate(template: string, context: TemplateContext = {}): string {
  if (!template) return '';

  const now = new Date();
  const cleanFilename = (context.filename || 'Untitled Video')
    .replace(/\.[^/.]+$/, '') // remove extension
    .replace(/[_-]/g, ' ') // replace underscores/dashes with spaces
    .replace(/\s+/g, ' ')
    .trim();

  const formattedDate = context.date || now.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const year = context.year || String(now.getFullYear());
  const channelName = context.channelName || 'YouTube Channel';
  const category = context.category || 'General';
  const folderName = context.folderName || 'Drive Folder';

  return template
    .replace(/{{\s*(?:filename|fileName)\s*}}/gi, cleanFilename)
    .replace(/{{\s*(?:date|today)\s*}}/gi, formattedDate)
    .replace(/{{\s*year\s*}}/gi, year)
    .replace(/{{\s*(?:channel_name|channelName|channel)\s*}}/gi, channelName)
    .replace(/{{\s*category\s*}}/gi, category)
    .replace(/{{\s*(?:folder|folder_name)\s*}}/gi, folderName);
}

export const DEFAULT_TITLE_TEMPLATE = '{{filename}} | Complete Guide {{year}}';
export const DEFAULT_DESCRIPTION_TEMPLATE = `In this video, we explore {{filename}} in depth.

🔔 Subscribe to {{channel_name}} for daily updates on tech, automation, and content workflows!
📅 Published on {{date}}
📁 Category: {{category}}

#{{category}} #{{channel_name}} #Automation`;

export const DEFAULT_TAGS_TEMPLATE = '{{filename}}, {{channel_name}}, {{category}}, tutorial, automation, {{year}}';
