function contact(topic: string, address: string, subject = topic) {
  return { topic, address, href: `mailto:${address}?subject=${encodeURIComponent(subject)}` };
}

export const contacts = {
  general: contact('General inquiries', 'office@signwriting.org'),
  help: contact('Help with SignWriting', 'help@signwriting.org'),
  education: contact('Teaching and learning', 'education@signwriting.org'),
  research: contact('Research collaboration', 'research@signwriting.org'),
  partnerships: contact('Institutional partnerships', 'partnerships@signwriting.org'),
  funding: contact('Funding and grants', 'funding@signwriting.org'),
  translations: contact('Translations and corrections', 'translations@signwriting.org'),
  security: contact('Private security reports', 'security@signwriting.org', 'Private security report')
};
