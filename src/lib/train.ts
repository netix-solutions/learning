export type RewardTheme = 'garden' | 'train' | 'dinosaurs' | 'bakery' | 'characters';
export type TrainCarId = 'passenger' | 'cargo' | 'aquarium' | 'garden' | 'observatory' | 'caboose' | 'dining' | 'sleeper' | 'bullet-coach' | 'tanker' | 'log-flatcar' | 'coal';
export type TrainEngineId = 'engine' | 'passenger-engine' | 'bullet-engine' | 'diesel-engine' | 'j-steam-engine';
export type DinosaurId = "triceratops" | "stegosaurus" | "brachiosaurus" | "parasaurolophus" | "ankylosaurus" | "tyrannosaurus";
export type BakeryTreatId = "donut" | "cupcake" | "cakepop" | "cookie" | "croissant" | "macarons";
export type RewardCollection = "train" | "engines" | "dinosaurs" | "bakery";
/** A wooden toy character: bought once, kept for good, and worn as the child's picture. */
export type Character = { id: string; name: string; image: string; price: number };
export type TrainState = { characterCatalog?: Character[]; characters?: string[]; wearing?: string | null; originalAvatar?: string; enginePurchases?: {id:string;engineId:TrainEngineId;pricePaid:number}[]; activeEngine?: TrainEngineId; engines?: TrainEngineId[]; engineCatalog?: {id:TrainEngineId;name:string;price:number;sort:number}[]; bakeryCatalog?: {id:BakeryTreatId;name:string;price:number;sort:number}[]; treats?: {id:string;treatId:BakeryTreatId;pricePaid?:number}[]; dinosaurCatalog?: {id:DinosaurId;name:string;price:number;sort:number}[]; dinosaurs?: {id:string;dinosaurId:DinosaurId;pricePaid?:number}[]; theme: RewardTheme; earned: number; spent: number; balance: number; catalog: { id: TrainCarId; name: string; price: number; sort: number }[]; cars: {id: string; carId: TrainCarId; position: number;pricePaid?:number}[] };
