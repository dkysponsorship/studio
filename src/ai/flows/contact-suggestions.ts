// Contact suggestions AI agent.
//
// - suggestContacts - A function that suggests contacts based on a partial username.
// - SuggestContactsInput - The input type for the suggestContacts function.
// - SuggestContactsOutput - The return type for the suggestContacts function.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestContactsInputSchema = z.object({
  partialUsername: z
    .string()
    .describe('The partial username to search for contacts.'),
});
export type SuggestContactsInput = z.infer<typeof SuggestContactsInputSchema>;

const SuggestContactsOutputSchema = z.array(
  z.object({
    id: z.string().describe('The user ID of the suggested contact.'),
    username: z.string().describe('The username of the suggested contact.'),
    profile_pic: z
      .string()
      .optional()
      .describe('The profile picture of the suggested contact.'),
  })
);
export type SuggestContactsOutput = z.infer<typeof SuggestContactsOutputSchema>;

export async function suggestContacts(
  input: SuggestContactsInput
): Promise<SuggestContactsOutput> {
  return suggestContactsFlow(input);
}

const findPotentialContacts = ai.defineTool({
  name: 'findPotentialContacts',
  description:
    'Retrieves a list of potential contacts from the database based on a partial username.',
  inputSchema: z.object({
    partialUsername: z
      .string()
      .describe('The partial username to search for.'),
  }),
  outputSchema: z.array(
    z.object({
      id: z.string().describe('The user ID of the potential contact.'),
      username: z.string().describe('The username of the potential contact.'),
      profile_pic: z
        .string()
        .optional()
        .describe('The profile picture of the potential contact.'),
    })
  ),
},
async input => {
  // TODO: Implement the database query here to fetch potential contacts.
  // This is just a placeholder - replace with actual database interaction.
  // The database interaction should search for users whose usernames contain the partialUsername.
  // Make sure to return the profile_pic as well.

  const mockContacts = [
    {
      id: '1',
      username: 'johndoe',
      profile_pic: 'https://example.com/johndoe.jpg',
    },
    {
      id: '2',
      username: 'janedoe',
      profile_pic: 'https://example.com/janedoe.jpg',
    },
    {
      id: '3',
      username: 'johnsmith',
      profile_pic: 'https://example.com/johnsmith.jpg',
    },
  ];

  const filteredContacts = mockContacts.filter(contact =>
    contact.username.includes(input.partialUsername)
  );

  return filteredContacts;
});

const prompt = ai.definePrompt({
  name: 'suggestContactsPrompt',
  input: {schema: SuggestContactsInputSchema},
  output: {schema: SuggestContactsOutputSchema},
  tools: [findPotentialContacts],
  system:
    'You are a contact suggestion service.  Given a partial username, you will return a list of suggested contacts from the findPotentialContacts tool.  Only include a contact in the output if their username is at least 50% similar to the partial username.',
  prompt: `Here is the partial username: {{{partialUsername}}}.  Suggest contacts whose username is a good match.`,
});

const suggestContactsFlow = ai.defineFlow(
  {
    name: 'suggestContactsFlow',
    inputSchema: SuggestContactsInputSchema,
    outputSchema: SuggestContactsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
