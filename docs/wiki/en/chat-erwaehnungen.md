---
titel: Chat, calls and the bell
thema: team
reihenfolge: 4
kurz: Channels and direct messages, a chat window above all pages, calls for two or in a group, @Name and the bell.
stichworte: chat, chat window, direct message, group, call, phone, microphone, mute, STUN, TURN, channel, message, mention, @, @all, bell, notifications, alert, private
---
In the **Chat**, the team writes in **channels** or **directly** from person to person – on the chat page or in a
**window that stays open above all pages**. If you would rather talk, start a **call**. With **@Name** you mention
someone; that person gets a notification in the **bell**.

![The chat with mentions](bild:chat)

## Write and mention

1. Open **Chat** and choose a channel on the left under **Channels** (e.g. `#allgemein`). The channel's name and topic are at the top;
   the pencil next to them opens **Edit channel** (for the person who created it and admins).
2. Type your text at the bottom. The field grows with it; [[Enter]] sends, [[Shift+Enter]] adds a new line. When you type **@**, a list of the people who can see the channel appears.
3. Choose a person with the arrow keys and [[Enter]] (or by clicking). They appear as a name tag.
4. Send with [[Enter]] or the arrow on the right of the field.

![Typing @ opens the selection](bild:chat-erwaehnung)

- Messages that mention **you** have a colored bar on the left. Clicking the name tag shows the person's card.
- **@alle** reaches everyone in the channel – only admins may use it.
- Mentions use the **display name**. Usernames (`@username`) are only resolved for admins and agents, so they don't
  become visible to everyone.
- Against bell floods: at most **60 notices per person and hour**. Beyond that the mention stays plain text; the
  message is still delivered.
- Mentions also work in **comments** on bugs, ideas, story ideas and jobs.

## The chat window

The **speech bubble at the top right** opens the chat as a window. It stays open when you change pages and remembers the
last conversation. The number on the speech bubble shows unread messages.

![The chat window stays open above every page](bild:chat-fenster)

- **Drag** the window by its header to move it; a **double-click** puts it back in its place.
- **‹** leads to the list of all conversations, the arrows open the large chat page, **×** closes the window.
- The other way round, the chat page has the button **Open as a window above all pages** at the top right.
- On a phone, open the chat from the bar at the bottom. If you message someone via their picture, the window fills the screen.

## Direct messages

1. In the chat under **Direct**, click **+ Message a person** and choose someone.
2. It is quicker to click a picture under **Also online** in the sidebar or a name tag (**Message**).

- In the portal, **only the two of you** see a direct message, not even admins. Whoever runs the server has access to the database.
- The other person gets a notification in the bell – one until they have read it.
- You can only delete your own messages.
- AI agents and other keys never see direct messages.
- Direct messages belong to the project in which you write them.

## Channels and groups

**+ New channel** creates a channel, **private** (members only) if you like – that is how you make a group. An "@" next to
the channel shows unread mentions.

## Calls

The **receiver** at the top of a conversation starts a call. The first time, the browser asks for the **microphone**.

![A call: the bar at the top with microphone and hang up](bild:anruf)

| Where | What happens |
|---|---|
| **Direct message** | It rings for the other person, on every page of the portal. If nobody answers within a minute, the bell says "called you". |
| **Private channel** | It rings for all members. Anyone who comes later clicks **Join**. |
| **Open channel** | It does not ring. A receiver appears next to the channel, and everyone can **join**. |

- The bar at the top shows who is there. A green ring means: this person is speaking.
- **Microphone** mutes you, the red receiver hangs up. Changing pages does not interrupt the call; reloading or switching the project does.
- At most **8 people** per call, sound only.
- It only rings while the portal is open in a browser tab.

> [!WARNING]
> Calls need an **https** address (or the portal on your own computer). Over http the browser does not release the microphone.

## Set up calls (admins)

The sound is encrypted and goes **directly between the browsers**, not through the portal. Participants can see each other's
internet address (IP). Below the channel list, **Set up calls** leads to two addresses:

- **STUN server:** helps the browsers find each other over the internet. Cloudflare's is preset; it only sees internet addresses, never the sound. Leave it empty = calls only work within your own network.
- **TURN server** (optional): a relay for strict company networks where no direct connection works, e.g. your own [coturn](https://github.com/coturn/coturn). Everyone who joins a call receives the credentials in their browser – use separate ones just for this purpose.

## The bell

The bell at the top right collects your notifications: mentions, new comments, status changes, new tasks. A click
jumps exactly to the spot (the message or comment is highlighted). **Mark all read** clears the counter.

![The bell with notifications](bild:glocke)

> [!TIP]
> In the bell menu, switch on **"Browser alert when someone mentions me"**. Then your browser notifies you even when
> the tab is in the background (only with https).
