export interface GlobalActivity {
    title: string;
    category: 'Hänga' | 'Sport & Motion' | 'Event & Kultur';
    subcategory: string;
    icon?: string | undefined;
}

export const activities: GlobalActivity[] = [

    // Hänga
    { title: 'Ta en bärs', category: 'Hänga', subcategory: 'Dryck', icon: '🍺'},
    { title: 'Vinprovning', category: 'Hänga', subcategory: 'Dryck', icon: '🍷'},
    { title: 'Gå på cocktailbar', category: 'Hänga', subcategory: 'Dryck', icon: '🍹'},
    { title: 'Afterwork', category: 'Hänga', subcategory: 'Dryck', icon: '🍺'},
    { title: 'Övrigt (Dryck)', category: 'Hänga', subcategory: 'Dryck', icon: '🥛'},

    { title: 'Brunch', category: 'Hänga', subcategory: 'Mat', icon: '🥓'},
    { title: 'Testa restaurang', category: 'Hänga', subcategory: 'Mat', icon: '🍽️'},
    { title: 'Middagsklubb', category: 'Hänga', subcategory: 'Mat', icon: '🧑‍🍳'},
    { title: 'Streetfood', category: 'Hänga', subcategory: 'Mat', icon: '🥙'},
    { title: 'Övrigt (Mat)', category: 'Hänga', subcategory: 'Mat', icon: '🍴'},

    { title: 'Konditori', category: 'Hänga', subcategory: 'Fika', icon: '🥨'},
    { title: 'Glass i solen', category: 'Hänga', subcategory: 'Fika', icon: '🍦'},
    { title: 'Kaffe & Bulle', category: 'Hänga', subcategory: 'Fika', icon: '☕'},
    { title: 'Hipsterkaffe', category: 'Hänga', subcategory: 'Fika', icon: '☕'},
    { title: 'Övrigt (Fika)', category: 'Hänga', subcategory: 'Fika', icon: '🍰'},

    { title: 'Picknick', category: 'Hänga', subcategory: 'Chill', icon: '🧺'},
    { title: 'Brädspelskväll', category: 'Hänga', subcategory: 'Chill', icon: '🎲'},
    { title: 'Filmkväll', category: 'Hänga', subcategory: 'Chill', icon: '🎬'},
    { title: 'Grilla', category: 'Hänga', subcategory: 'Chill', icon: '🍢'},
    { title: 'Övrigt (Chill)', category: 'Hänga', subcategory: 'Chill', icon: '😎'},

    // Sport & Motion

    { title: 'Padel', category: 'Sport & Motion', subcategory: 'Racketsport', icon: '🎾'},
    { title: 'Tennis', category: 'Sport & Motion', subcategory: 'Racketsport', icon: '🎾'},
    { title: 'Badminton', category: 'Sport & Motion', subcategory: 'Racketsport', icon: '🏸'},
    { title: 'Pingis', category: 'Sport & Motion', subcategory: 'Racketsport', icon: '🏓'},
    { title: 'Squash', category: 'Sport & Motion', subcategory: 'Racketsport', icon: '🎾'},
    { title: 'Pickelball', category: 'Sport & Motion', subcategory: 'Racketsport', icon: '🏓'},
    { title: 'Övrigt (Racketsport)', category: 'Sport & Motion', subcategory: 'Racketsport', icon: '🍭'},

    { title: 'Fotboll', category: 'Sport & Motion', subcategory: 'Lagsport', icon: '⚽'},
    { title: 'Basket', category: 'Sport & Motion', subcategory: 'Lagsport', icon: '🏀'},
    { title: 'Volleyboll', category: 'Sport & Motion', subcategory: 'Lagsport', icon: '🏐'},
     { title: 'Handboll', category: 'Sport & Motion', subcategory: 'Lagsport', icon: '⚪'},
    { title: 'Innebandy', category: 'Sport & Motion', subcategory: 'Lagsport', icon: '🏑'},
    { title: 'Ishockey', category: 'Sport & Motion', subcategory: 'Lagsport', icon: '🏒'},
     { title: 'Cricket', category: 'Sport & Motion', subcategory: 'Lagsport', icon: '🏏'},
     { title: 'Brännboll', category: 'Sport & Motion', subcategory: 'Lagsport', icon: '🏏'},
    { title: 'Övrgit (Lagsport)', category: 'Sport & Motion', subcategory: 'Lagsport', icon: '🏉'},

    { title: 'Discgolf', category: 'Sport & Motion', subcategory: 'Precision', icon: '🥏'},
    { title: 'Boule', category: 'Sport & Motion', subcategory: 'Precision', icon: '🪩'},
    { title: 'Bowling', category: 'Sport & Motion', subcategory: 'Precision', icon: '🎳'},
    { title: 'Biljard', category: 'Sport & Motion', subcategory: 'Precision', icon: '🎱'},
    { title: 'Dart', category: 'Sport & Motion', subcategory: 'Precision', icon: '🎯'},
    { title: 'Shuffleboard', category: 'Sport & Motion', subcategory: 'Precision', icon: '🔀'},
    { title: 'Curling', category: 'Sport & Motion', subcategory: 'Precision', icon: '🥌'},
    { title: 'Övrigt (Precision)', category: 'Sport & Motion', subcategory: 'Precision', icon: '🏹'},

    { title: 'Löprunda', category: 'Sport & Motion', subcategory: 'Ute & Äventyr', icon: '🏃🏽‍➡️'},
    { title: 'Vandring', category: 'Sport & Motion', subcategory: 'Ute & Äventyr', icon: '🚶🏽‍➡️'},
    { title: 'Klättring', category: 'Sport & Motion', subcategory: 'Ute & Äventyr', icon: '🧗🏽‍♂️'},
    { title: 'Kajak/Sup', category: 'Sport & Motion', subcategory: 'Ute & Äventyr', icon: '🛶'},
    { title: 'Cykling', category: 'Sport & Motion', subcategory: 'Ute & Äventyr', icon: '🚴🏽'},
    { title: 'Bada', category: 'Sport & Motion', subcategory: 'Ute & Äventyr', icon: '🏊🏽‍♀️'},
    { title: 'Ridning', category: 'Sport & Motion', subcategory: 'Ute & Äventyr', icon: '🏇'},
    { title: 'Studsmatta', category: 'Sport & Motion', subcategory: 'Ute & Äventyr', icon: '🦘'},
    { title: 'Paintball', category: 'Sport & Motion', subcategory: 'Ute & Äventyr', icon: '🔫'},
    { title: 'Övrigt (Ute & Äventyr)', category: 'Sport & Motion', subcategory: 'Ute & Äventyr', icon: '🌳'},

    // Event & Kultur
    { title: 'Konsert', category: 'Event & Kultur', subcategory: 'Musik & Scen', icon: '🎶'},
    { title: 'Stand-up', category: 'Event & Kultur', subcategory: 'Musik & Scen', icon: '😂'},
    { title: 'Teater', category: 'Event & Kultur', subcategory: 'Musik & Scen', icon: '🎭'},
    { title: 'Musikal', category: 'Event & Kultur', subcategory: 'Musik & Scen', icon: '🎶'},
    { title: 'Festival', category: 'Event & Kultur', subcategory: 'Musik & Scen', icon: '🎪'},
    { title: 'Övrigt (Musik & Scen)', category: 'Event & Kultur', subcategory: 'Musik & Scen', icon: '🤩'},

    { title: 'Bio', category: 'Event & Kultur', subcategory: 'Film & Konst', icon: '🎥'},
    { title: 'Museibesök', category: 'Event & Kultur', subcategory: 'Film & Konst', icon: '🏛️'},
    { title: 'Vernissage & Galleri', category: 'Event & Kultur', subcategory: 'Film & Konst', icon: '🖼️'},
    { title: 'Fotoutställning', category: 'Event & Kultur', subcategory: 'Film & Konst', icon: '🖼️'},
    { title: 'Filmfestival', category: 'Event & Kultur', subcategory: 'Film & Konst', icon: '🎞️'},
    { title: 'Övrigt (Film & Konst)', category: 'Event & Kultur', subcategory: 'Film & Konst', icon: '🥸'},

    { title: 'Quiz-kväll', category: 'Event & Kultur', subcategory: 'Nöje', icon: '📝'},
    { title: 'Karaoke', category: 'Event & Kultur', subcategory: 'Nöje', icon: '🎤'},
    { title: 'Escape Room', category: 'Event & Kultur', subcategory: 'Nöje', icon: '🤔'},
    { title: 'Arkadhall', category: 'Event & Kultur', subcategory: 'Nöje', icon: '🕹️'},
    { title: 'Tivoli', category: 'Event & Kultur', subcategory: 'Nöje', icon: '🎢'},
    { title: 'Övrigt (Nöje)', category: 'Event & Kultur', subcategory: 'Nöje', icon: '🙂'},

    { title: 'Gå på fotbollsmatch', category: 'Event & Kultur', subcategory: 'Live-sport', icon: '⚽'},
    { title: 'Gå på ishockeymatch', category: 'Event & Kultur', subcategory: 'Live-sport', icon: '🏒'},
    { title: 'Gå på bandymatch', category: 'Event & Kultur', subcategory: 'Live-sport', icon: '🏒'},
    { title: 'Sportbar-häng', category: 'Event & Kultur', subcategory: 'Live-sport', icon: '🍻'},
    { title: 'Övrigt (Live-sport)', category: 'Event & Kultur', subcategory: 'Live-sport', icon: '👏'},

   


    
    

   


    
    


]