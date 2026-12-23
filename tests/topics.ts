export const topics = [
  ['General inquiries', 'office@signwriting.org'],
  ['Help with SignWriting', 'help@signwriting.org'],
  ['Teaching and learning', 'education@signwriting.org'],
  ['Research collaboration', 'research@signwriting.org'],
  ['Institutional partnerships', 'partnerships@signwriting.org'],
  ['Funding and grants', 'funding@signwriting.org'],
  ['Translations and corrections', 'translations@signwriting.org'],
  ['Private security reports', 'security@signwriting.org', 'Private security report']
].map(([topic, address, subject = topic]) => ({ topic, address, subject }));
