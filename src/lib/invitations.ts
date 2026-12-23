import { contacts } from './contacts';

export const invitations = [
  {
    area: 'Education',
    invitation: 'Develop teaching materials, share classroom experience, and support literacy in written sign languages.',
    action: 'Discuss teaching materials',
    ...contacts.education
  },
  {
    area: 'Research',
    invitation: 'Study how people read and write sign languages, or develop a research proposal together.',
    action: 'Propose a study with signers',
    ...contacts.research
  },
  {
    area: 'Technology and preservation',
    invitation: 'Help maintain software, host services, and preserve dictionaries and written documents.',
    action: 'Discuss hosting and preservation',
    ...contacts.partnerships
  },
  {
    area: 'Funding and partnerships',
    invitation: 'Support continued development, propose a grant, or discuss a lasting institutional partnership.',
    action: 'Discuss a grant or funding',
    ...contacts.funding
  }
];
