// Contact suggestions AI agent.
//
// - suggestContacts - A function that suggests contacts based on a partial username.
// - SuggestContactsInput - The input type for the suggestContacts function.
// - SuggestContactsOutput - The return type for the suggestContacts function.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { UserProfile } from '@/contexts/AuthContext';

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
async ({ partialUsername }) => {
  if (!partialUsername) {
    return [];
  }

  try {
    const usersRef = collection(db, 'users');
    // Firestore does not support partial string matching natively.
    // A common approach is to query for a range.
    const q = query(
      usersRef,
      where('username', '>=', partialUsername),
      where('username', '<=', partialUsername + '\uf8ff')
    );

    const querySnapshot = await getDocs(q);
    const users: SuggestContactsOutput = [];
    querySnapshot.forEach((doc) => {
      const userData = doc.data() as UserProfile;
      users.push({
        id: doc.id,
        username: userData.username || '',
        profile_pic: userData.profile_pic || '',
      });
    });
    return users;
  } catch (error) {
    console.error("Error fetching potential contacts:", error);
    return [];
  }
});

const prompt = ai.definePrompt({
  name: 'suggestContactsPrompt',
  input: {schema: SuggestContactsInputSchema},
  output: {schema: SuggestContactsOutputSchema},
  tools: [findPotentialContacts],
  system:
    'You are a contact suggestion service. Given a partial username, you will return a list of suggested contacts from the findPotentialContacts tool. The tool has already filtered the users. Return all the users provided by the tool.',
  prompt: `Here is the partial username: {{{partialUsername}}}. Suggest contacts whose username is a good match.`,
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
