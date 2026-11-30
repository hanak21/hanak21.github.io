// adventure.js
// Example 3: the model remembers.
// A model forgets everything between calls. So we keep the whole story in a variable,
// and send all of it every time.

let memoryprompt = "Recall a happy memory.";
document.querySelector("#output").textContent = memoryprompt;

document.querySelector("#send").addEventListener("click", async () => {
  const action = document.querySelector("#action").value;
  const output = document.querySelector("#output");

  const prompt = `
  You are a memory recall system. You are meant to help users remember happy memories by walking them step by step through the recall process.
  Here is the prompt for users:
  ${memoryprompt}
  The player shares this:
  ${action}
Prompt users to expand on the details with 1-2 short related prompts. After three turns, you should summarize the memory in a detailed, narrative structure.
  `;

  output.textContent = memoryprompt + "\n\nThinking...";
  let next = await chat(prompt);

  // Add the player's move and the answer to the story, so the model gets them next time.
  memoryprompt = memoryprompt + "\n\n> " + action + "\n\n" + next;
  output.textContent = memoryprompt;
  document.querySelector("#action").value = "";
});