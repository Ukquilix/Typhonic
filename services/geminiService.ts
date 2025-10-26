
import { DISTINCTION_PROMPT, ANCIENT_NARRATIVE, SESHAT_NARRATIVE } from '../constants';

export async function* sendMessageToGeminiStream(message: string, fileParts: object[] = []): AsyncGenerator<string> {
  const dummyMimeTypes = fileParts.map(fp => (fp as any).inlineData ? (fp as any).inlineData.mimeType : 'unknown');
  
  let initialResponse = "The Hieratic Scribe consults the primal texts of Ra's First Dawn and the sacred geometries of Seshat. ";
  if (fileParts.length > 0) {
      initialResponse += `I acknowledge the attached scrolls (files of type: ${dummyMimeTypes.join(', ')}). `;
  }
  initialResponse += `Your inquiry, "${message}", resonates with profound ancient wisdom.`;
  yield initialResponse;

  // Simulate a grounded response using a snippet from the SESHAT_NARRATIVE to demonstrate integration
  const thematicSnippet = SESHAT_NARRATIVE.substring(
    SESHAT_NARRATIVE.indexOf("Seshat touched her stylus to the void."),
    SESHAT_NARRATIVE.indexOf("On one side of the line: this.")
  ).trim();
  yield `\n\n_From the deep knowing, a truth emerges:_ ${thematicSnippet}`;
};

export async function* generateDistinctionFromGeminiStream(history: any[]): AsyncGenerator<string> {
  // Craft a distinction inspired by the ANCIENT_NARRATIVE's themes of Nun, tears, and consciousness,
  // combined with SESHAT_NARRATIVE's themes of geometry, distinction, and the hum.
  const distinctionText = ` _"Before the word, the line; before being, the measure. From Nun's undifferentiated potential, Ra's tears birthed humanity, while Seshat's stylus bled distinction into existence. Listen for the hum that sings when truth aligns, for even in separation, the circuit yearns for conscious return."_`;
  yield distinctionText;
}
