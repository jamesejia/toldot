# Toldot

Proof of concept for a family study game. An opening (Genesis 25:19-28), a path through the parsha, and the first episode, the stew (25:29-34).

Play signed out (saves in this browser) or sign in with Google to sync.
The published rules in the Firebase console hold the family list;
`firestore.rules` here shows their shape with placeholder addresses.

The Feedback button stores each note with the player's place in the game, under `shared/{uid}/feedback`.
Notes written signed out wait in that browser until someone signs in. Parents can read and copy all notes from the same button.

Do not add personal details to this repository.
