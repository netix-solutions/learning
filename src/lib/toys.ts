/** A toy character: bought once with tokens and kept for good, to play as or to bring along. */
export type Toy = { id: string; name: string; image: string; price: number; owned: boolean };
/** Every toy there is, what a child has to spend, and the ids of the friends walking along, longest first (see get_my_friends in the database). */
export type ToyBook = { balance: number; catalog: Toy[]; along: string[] };
/** The pictures of the friends who walk along. */
export const picturesAlong = ({ catalog, along }: ToyBook) => along.flatMap((id) => catalog.find((toy) => toy.id === id)?.image ?? []);
/** What a profile keeps for a child who plays as this toy: a short id for the simple characters, or else its picture. */
export const avatarOf = ({ image }: Toy) => image.match(/^\/images\/avatars\/(.+)\.webp$/)?.[1] ?? image;
/** The book once a toy is paid for, for looking at the screens without an account. */
export const pretendToOwn = (book: ToyBook, toy: Toy): ToyBook => (toy.owned ? book : { ...book, balance: book.balance - toy.price, catalog: book.catalog.map((other) => (other.id === toy.id ? { ...other, owned: true } : other)) });
