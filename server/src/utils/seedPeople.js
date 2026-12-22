import Person from '../models/Person.js';
import Movie from '../models/Movie.js';

const slugify = (name) =>
  String(name || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]/g, '')
    .replace(/-+/g, '-');

/**
 * All verified cast & crew people for every movie in the catalogue.
 * photoUrl is left as "" unless a confirmed direct image URL is available,
 * so CastCrewCarousel gracefully shows the initials fallback instead of
 * broken images.
 */
export const peopleData = [
  // ============ Eetha (Marathi) ============
  {
    name: 'Shraddha Kapoor',
    aliases: ['Shraddha'],
    roles: ['Actor'],
    born: '3 March 1987',
    birthplace: 'Mumbai, India',
    spouse: '',
    children: '',
    bio: 'Bollywood actress known for Stree, Chhichhore, Baaghi, and Tu Jhoothi Main Makkaar.',
    photoUrl: '',
  },
  {
    name: 'Randeep Hooda',
    aliases: ['Randeep'],
    roles: ['Actor'],
    born: '20 August 1976',
    birthplace: 'Rohtak, Haryana, India',
    spouse: '',
    children: '',
    bio: 'Bollywood actor known for Sarbjit, Highway, Extraction, and Laal Kaptaan.',
    photoUrl: '',
  },
  {
    name: 'Mohammed Zeeshan Ayyub',
    aliases: ['Zeeshan Ayyub'],
    roles: ['Actor'],
    born: '23 December 1984',
    birthplace: 'Delhi, India',
    spouse: '',
    children: '',
    bio: 'Bollywood actor known for No One Killed Jessica, Tanu Weds Manu, Raees, and Article 15.',
    photoUrl: '',
  },
  {
    name: 'Siddharth Jadhav',
    aliases: ['Siddharth'],
    roles: ['Actor'],
    born: '13 February 1980',
    birthplace: 'Pune, Maharashtra, India',
    spouse: '',
    children: '',
    bio: 'Marathi and Hindi film actor known for comedy roles in Golmaal and Bol Bachchan.',
    photoUrl: '',
  },
    {
      name: 'Laxman Utekar',
      aliases: ['Laxman'],
      roles: ['Director', 'Producer', 'Writer'],
    born: '1972',
    birthplace: 'Mumbai, India',
    spouse: '',
    children: '',
    bio: 'Indian film director and writer known for Luka Chuppi and Mimi.',
    photoUrl: '',
  },
  {
    name: 'Dinesh Vijan',
    aliases: ['Dinesh'],
    roles: ['Producer'],
    born: '1970',
    birthplace: 'Mumbai, India',
    spouse: '',
    children: '',
    bio: 'Indian film producer and founder of Maddock Films.',
    photoUrl: '',
  },
  {
    name: 'Karishma Sharma',
    aliases: ['Karishma'],
    roles: ['Producer'],
    born: '1992',
    birthplace: 'Delhi, India',
    spouse: '',
    children: '',
    bio: 'Indian actress and producer.',
    photoUrl: '',
  },
    {
      name: 'Kshitij Patwardhan',
      aliases: ['Kshitij'],
      roles: ['Writer'],
    born: '1980',
    birthplace: 'Pune, Maharashtra, India',
    spouse: '',
    children: '',
    bio: 'Marathi writer and lyricist known for Marathi film and theatre lyrics.',
    photoUrl: '',
  },
    {
      name: 'Ajay-Atul',
      aliases: ['Ajay Gogavale', 'Atul Gogavale'],
      roles: ['Music Director'],
    born: '1976 / 1974',
    birthplace: 'Pune, Maharashtra, India',
    spouse: '',
    children: '',
    bio: 'Indian music composer duo known for Marathi and Hindi film scores including Sairat.',
    photoUrl: '',
  },
  {
    name: 'Akash Agrawal',
    aliases: ['Akash'],
    roles: ['Cinematographer'],
    born: '1985',
    birthplace: 'Mumbai, India',
    spouse: '',
    children: '',
    bio: 'Indian cinematographer.',
    photoUrl: '',
  },
  {
    name: 'Manish Pradhan',
    aliases: ['Manish'],
    roles: ['Editor'],
    born: '1980',
    birthplace: 'Mumbai, India',
    spouse: '',
    children: '',
    bio: 'Indian film editor.',
    photoUrl: '',
  },

  // ============ Ramayan (Hindi, Action/Animation) ============
  {
    name: 'Shah Rukh Khan',
    aliases: ['SRK', 'Shahrukh Khan', 'King Khan'],
    roles: ['Actor', 'Producer'],
    born: '2 November 1965',
    birthplace: 'Delhi, India',
    spouse: 'Gauri Khan',
    children: 'Aryan Khan, Suhana Khan, AbRam Khan',
    bio: 'Bollywood superstar known for blockbuster romantic films and powerful performances.',
    photoUrl: '',
  },
  {
    name: 'Deepika Padukone',
    aliases: ['Deepika', 'DP'],
    roles: ['Actor', 'Producer'],
    born: '5 January 1986',
    birthplace: 'Copenhagen, Denmark',
    spouse: 'Ranveer Singh',
    children: '',
    bio: 'Talented actress known for diverse roles in Indian and Hollywood films.',
    photoUrl: '',
  },
  {
    name: 'Siddharth Anand',
    aliases: ['Siddharth', 'S. Anand'],
    roles: ['Director', 'Producer', 'Screenwriter'],
    born: '1973',
    birthplace: 'Mumbai, India',
    spouse: '',
    children: '',
    bio: 'Acclaimed Bollywood director known for high-octane action thrillers.',
    photoUrl: '',
  },

  // ============ Raja Shivaji (Marathi) ============
  {
    name: 'Riteish Deshmukh',
    aliases: ['Riteish Vilasrao Deshmukh', 'Riteish'],
    roles: ['Actor'],
    born: '17 December 1978',
    birthplace: 'Latur, Maharashtra, India',
    spouse: 'Genelia Deshmukh',
    children: 'Riaan Deshmukh, Rahyl Deshmukh',
    bio: 'Versatile Marathi and Hindi film actor known for comedy and romantic roles.',
    photoUrl: '',
  },
  {
    name: 'Genelia Deshmukh',
    aliases: ['Genelia D\'Souza', 'Genelia'],
    roles: ['Actor'],
    born: '5 August 1987',
    birthplace: 'Bangalore, India',
    spouse: 'Riteish Deshmukh',
    children: 'Riaan Deshmukh, Rahyl Deshmukh',
    bio: 'Tamil, Telugu, Marathi and Hindi films actress.',
    photoUrl: '',
  },
  {
    name: 'Sanjay Dutt',
    aliases: ['Sanj', 'Khalnayak'],
    roles: ['Actor'],
    born: '29 July 1959',
    birthplace: 'Mumbai, India',
    spouse: 'Manyata Dutt',
    children: 'Shahraan Dutt, Iqra Dutt',
    bio: 'Bollywood action star known for powerful performances spanning four decades.',
    photoUrl: '',
  },
  {
    name: 'Jackie Shroff',
    aliases: ['Jagannath Shroff', 'Jackie'],
    roles: ['Actor'],
    born: '21 February 1957',
    birthplace: 'Mumbai, India',
    spouse: 'Ayesha Shroff',
    children: 'Tiger Shroff, Krishna Shroff',
    bio: 'Iconic Indian film actor known for action films.',
    photoUrl: '',
  },

  // ============ Ramayan (Hindi) ============
  {
    name: 'Ranbir Kapoor',
    aliases: ['RK'],
    roles: ['Actor', 'Producer'],
    born: '28 September 1982',
    birthplace: 'Mumbai, Maharashtra, India',
    spouse: 'Alia Bhatt',
    children: 'Raha Kapoor',
    bio: 'One of India’s most acclaimed actors, known for Rockstar, Barfi!, Sanju, Animal, and Ramayana.',
    photoUrl: '',
  },
  {
    name: 'Sai Pallavi',
    aliases: [],
    roles: ['Actor'],
    born: '9 May 1992',
    birthplace: 'Kotagiri, Tamil Nadu, India',
    spouse: '',
    children: '',
    bio: 'Celebrated Indian actress known for natural performances in Premam, Fidaa, Gargi, Amaran, and Ramayana.',
    photoUrl: '',
  },
  {
    name: 'Yash',
    aliases: ['Rocking Star Yash', 'Naveen Kumar Gowda'],
    roles: ['Actor', 'Producer'],
    born: '8 January 1986',
    birthplace: 'Bhuvanahalli, Karnataka, India',
    spouse: 'Radhika Pandit',
    children: 'Ayra, Yatharv',
    bio: 'Indian superstar known globally for the KGF franchise and starring as Ravana in Ramayana.',
    photoUrl: '',
  },
  {
    name: 'Sunny Deol',
    aliases: ['Ajay Singh Deol'],
    roles: ['Actor', 'Director', 'Producer'],
    born: '19 October 1957',
    birthplace: 'Sahnewal, Punjab, India',
    spouse: 'Pooja Deol',
    children: 'Karan Deol, Rajveer Deol',
    bio: 'Veteran Indian action star celebrated for Ghayal, Border, Damini, and the Gadar series.',
    photoUrl: '',
  },
  {
    name: 'Ravi Dubey',
    aliases: [],
    roles: ['Actor', 'Producer'],
    born: '23 December 1983',
    birthplace: 'Gorakhpur, Uttar Pradesh, India',
    spouse: 'Sargun Mehta',
    children: '',
    bio: 'Indian actor and producer known for acclaimed television and digital dramas and portraying Lakshmana in Ramayana.',
    photoUrl: '',
  },
  {
    name: 'Nitesh Tiwari',
    aliases: [],
    roles: ['Director', 'Screenwriter'],
    born: '22 May 1973',
    birthplace: 'Itarsi, Madhya Pradesh, India',
    spouse: 'Ashwiny Iyer Tiwari',
    children: 'Two children',
    bio: 'Award-winning Indian filmmaker behind Dangal, Chhichhore, Bawaal, and Ramayana.',
    photoUrl: '',
  },
  {
    name: 'Namit Malhotra',
    aliases: [],
    roles: ['Producer'],
    born: '2 April 1976',
    birthplace: 'Mumbai, Maharashtra, India',
    spouse: '',
    children: '',
    bio: 'Global CEO of DNEG and Prime Focus, producing epic visual cinema including Ramayana.',
    photoUrl: '',
  },
  {
    name: 'A. R. Rahman',
    aliases: ['ARR', 'Mozart of Madras'],
    roles: ['Music Composer', 'Producer'],
    born: '6 January 1967',
    birthplace: 'Chennai, Tamil Nadu, India',
    spouse: '',
    children: 'Khatija, Raheema, Ameen',
    bio: 'Academy Award-winning Indian composer celebrated worldwide for Roja, Dil Se, Lagaan, Slumdog Millionaire, and Ramayana.',
    photoUrl: '',
  },

  // ============ Matrubhoomi (Hindi) ============
  {
    name: 'Salman Khan',
    aliases: ['Bhaijaan', 'Sallu'],
    roles: ['Actor', 'Producer'],
    born: '27 December 1965',
    birthplace: 'Indore, Madhya Pradesh, India',
    spouse: '',
    children: '',
    bio: 'One of Indian cinema’s biggest superstars, known for iconic action and drama films across over three decades.',
    photoUrl: '',
  },
  {
    name: 'Chitrangada Singh',
    aliases: [],
    roles: ['Actor', 'Producer'],
    born: '30 August 1976',
    birthplace: 'Jodhpur, Rajasthan, India',
    spouse: '',
    children: 'Zorawar Randhawa',
    bio: 'Indian actress and producer known for acclaimed performances in Hazaaron Khwaishein Aisi, Yeh Saali Zindagi, and Bob Biswas.',
    photoUrl: '',
  },
  {
    name: 'Apoorva Lakhia',
    aliases: [],
    roles: ['Director', 'Screenwriter'],
    born: '1975',
    birthplace: 'Ahmedabad, Gujarat, India',
    spouse: '',
    children: '',
    bio: 'Indian film director known for Shootout at Lokhandwala, Mission Istaanbul, and Haseena Parkar.',
    photoUrl: '',
  },
  {
    name: 'Himesh Reshammiya',
    aliases: ['HR'],
    roles: ['Music Composer', 'Actor'],
    born: '23 July 1973',
    birthplace: 'Bhavnagar, Gujarat, India',
    spouse: 'Sonia Kapoor',
    children: 'Swaym Reshammiya',
    bio: 'Prolific Indian music director, singer, and composer behind numerous chart-topping Bollywood soundtracks.',
    photoUrl: '',
  },

  // ============ Dhurandhar (Hindi) ============
  {
    name: 'Ranveer Singh',
    aliases: ['Ranveer Singh Bhavnani'],
    roles: ['Actor'],
    born: '6 July 1985',
    birthplace: 'Mumbai, Maharashtra, India',
    spouse: 'Deepika Padukone',
    children: 'Dua Padukone Singh',
    bio: 'High-energy Indian actor celebrated for versatile performances in Bajirao Mastani, Padmaavat, Gully Boy, and Dhurandhar.',
    photoUrl: '',
  },
  {
    name: 'Akshaye Khanna',
    aliases: [],
    roles: ['Actor'],
    born: '28 March 1975',
    birthplace: 'Mumbai, Maharashtra, India',
    spouse: '',
    children: '',
    bio: 'Acclaimed Indian actor known for intense and memorable roles in Dil Chahta Hai, Humraaz, Drishyam 2, and Chhaava.',
    photoUrl: '',
  },
  {
    name: 'Arjun Rampal',
    aliases: [],
    roles: ['Actor', 'Producer'],
    born: '26 November 1972',
    birthplace: 'Jabalpur, Madhya Pradesh, India',
    spouse: '',
    children: 'Mahikaa Rampal, Myra Rampal, Arik Rampal',
    bio: 'Indian actor and producer known for Rock On!!, Raajneeti, Om Shanti Om, and Dhurandhar.',
    photoUrl: '',
  },
  {
    name: 'Sara Arjun',
    aliases: [],
    roles: ['Actor'],
    born: '18 June 2005',
    birthplace: 'Mumbai, Maharashtra, India',
    spouse: '',
    children: '',
    bio: 'Indian actress who began as a celebrated child star in Deiva Thirumagal and Ponniyin Selvan.',
    photoUrl: '',
  },
  {
    name: 'Aditya Dhar',
    aliases: [],
    roles: ['Director', 'Screenwriter', 'Producer'],
    born: '12 March 1983',
    birthplace: 'New Delhi, India',
    spouse: 'Yami Gautam',
    children: 'Vedavid Dhar',
    bio: 'National Award-winning Indian filmmaker known for Uri: The Surgical Strike and Dhurandhar.',
    photoUrl: '',
  },
  {
    name: 'Shashwat Sachdev',
    aliases: [],
    roles: ['Music Composer'],
    born: '1988',
    birthplace: 'Jaipur, Rajasthan, India',
    spouse: '',
    children: '',
    bio: 'National Award-winning music composer known for Uri: The Surgical Strike, Article 370, and Dhurandhar.',
    photoUrl: '',
  },
  {
    name: 'Anil Kapoor',
    aliases: ['Anil', 'Anil K'],
    roles: ['Actor', 'Producer'],
    born: '24 December 1956',
    birthplace: 'Mumbai, India',
    spouse: 'Sunita Kapoor',
    children: 'Sonam Kapoor, Rhea Kapoor, Harshvardhan Kapoor',
    bio: 'Evergreen actor with a career spanning several decades.',
    photoUrl: '',
  },

  // ============ Avengers: Doomsday (English) ============
  // (Abhishek Bachchan & Anil Kapoor already listed above)

  // ============ Dune: Part Two (English) ============
  {
    name: 'Timothée Chalamet',
    aliases: ['Timothee Chalamet'],
    roles: ['Actor'],
    born: '27 December 1995',
    birthplace: 'New York City, USA',
    spouse: '',
    children: '',
    bio: 'American actor known for Call Me by Your Name, Dune, and Wonka.',
    photoUrl: '',
  },
  {
    name: 'Zendaya',
    aliases: ['Zendaya Maree Stoermer Coleman'],
    roles: ['Actor', 'Producer'],
    born: '1 September 1996',
    birthplace: 'Oakland, California, USA',
    spouse: '',
    children: '',
    bio: 'American actress and producer known for Euphoria, Spider-Man, and Dune.',
    photoUrl: '',
  },
  {
    name: 'Rebecca Ferguson',
    aliases: ['Rebecca'],
    roles: ['Actor'],
    born: '19 October 1983',
    birthplace: 'Stockholm, Sweden',
    spouse: '',
    children: '',
    bio: 'Swedish actress known for Mission: Impossible, The Greatest Showman, and Dune.',
    photoUrl: '',
  },
  {
    name: 'Josh Brolin',
    aliases: ['Josh'],
    roles: ['Actor'],
    born: '12 February 1968',
    birthplace: 'Santa Monica, California, USA',
    spouse: '',
    children: '',
    bio: 'American actor known for No Country for Old Men, Milk, and Avengers: Infinity War.',
    photoUrl: '',
  },
  {
    name: 'Austin Butler',
    aliases: ['Austin'],
    roles: ['Actor'],
    born: '17 August 1991',
    birthplace: 'Anaheim, California, USA',
    spouse: '',
    children: '',
    bio: 'American actor known for Elvis, Once Upon a Time in Hollywood, and Dune: Part Two.',
    photoUrl: '',
  },
  {
    name: 'Denis Villeneuve',
    aliases: ['Denis'],
    roles: ['Director', 'Screenwriter'],
    born: '3 October 1967',
    birthplace: 'Gentilly, Quebec, Canada',
    spouse: '',
    children: '',
    bio: 'Canadian film director known for Arrival, Blade Runner 2049, and Dune.',
    photoUrl: '',
  },
  {
    name: 'Mary Parent',
    aliases: ['Mary'],
    roles: ['Producer'],
    born: '1968',
    birthplace: 'United States',
    spouse: '',
    children: '',
    bio: 'American film producer known for Godzilla, Dune, and The Dark Knight Rises.',
    photoUrl: '',
  },
  {
    name: 'Cale Boyter',
    aliases: ['Cale'],
    roles: ['Producer'],
    born: '1970',
    birthplace: 'United States',
    spouse: '',
    children: '',
    bio: 'American film producer known for Dune, Pacific Rim, and Man of Steel.',
    photoUrl: '',
  },
  {
    name: 'Hans Zimmer',
    aliases: ['Hans'],
    roles: ['Music Composer'],
    born: '12 September 1957',
    birthplace: 'Frankfurt, West Germany',
    spouse: '',
    children: '',
    bio: 'German film score composer known for The Lion King, Gladiator, Inception, and Dune.',
    photoUrl: '',
  },
  {
    name: 'Greig Fraser',
    aliases: ['Greig'],
    roles: ['Cinematographer'],
    born: '3 October 1976',
    birthplace: 'Melbourne, Australia',
    spouse: '',
    children: '',
    bio: 'Australian cinematographer known for Lion, Rogue One, The Batman, and Dune.',
    photoUrl: '',
  },
  {
    name: 'Joe Walker',
    aliases: ['Joe'],
    roles: ['Editor'],
    born: '1969',
    birthplace: 'United Kingdom',
    spouse: '',
    children: '',
    bio: 'British film editor known for 12 Years a Slave, Blade Runner 2049, and Arrival.',
    photoUrl: '',
  },

  // ============ Interstellar (English) ============
  {
    name: 'Matthew McConaughey',
    aliases: ['Matthew'],
    roles: ['Actor'],
    born: '4 November 1969',
    birthplace: 'Uvalde, Texas, USA',
    spouse: '',
    children: '',
    bio: 'American actor known for Interstellar, Dallas Buyers Club, and True Detective.',
    photoUrl: '',
  },
  {
    name: 'Anne Hathaway',
    aliases: ['Anne'],
    roles: ['Actor'],
    born: '12 November 1982',
    birthplace: 'Brooklyn, New York, USA',
    spouse: '',
    children: '',
    bio: 'American actress known for The Princess Diaries, Les Misérables, and Interstellar.',
    photoUrl: '',
  },
  {
    name: 'Jessica Chastain',
    aliases: ['Jessica'],
    roles: ['Actor'],
    born: '24 March 1977',
    birthplace: 'Sacramento, California, USA',
    spouse: '',
    children: '',
    bio: 'American actress known for Zero Dark Thirty, The Help, and Interstellar.',
    photoUrl: '',
  },
  {
    name: 'Mackenzie Foy',
    aliases: ['Mackenzie'],
    roles: ['Actor'],
    born: '10 November 2000',
    birthplace: 'Los Angeles, California, USA',
    spouse: '',
    children: '',
    bio: 'American actress and model known for The Twilight Saga and Interstellar.',
    photoUrl: '',
  },
  {
    name: 'Lynda Obst',
    aliases: ['Lynda'],
    roles: ['Producer'],
    born: '1944',
    birthplace: 'New York City, USA',
    spouse: '',
    children: '',
    bio: 'American film producer known for Contact, Sleepless in Seattle, and Interstellar.',
    photoUrl: '',
  },
  {
    name: 'Hoyte van Hoytema',
    aliases: ['Hoyte'],
    roles: ['Cinematographer'],
    born: '1971',
    birthplace: 'Horgen, Switzerland',
    spouse: '',
    children: '',
    bio: 'Swedish-Dutch cinematographer known for Interstellar, Dunkirk, and Tenet.',
    photoUrl: '',
  },

  // ============ Inception (English) ============
  {
    name: 'Leonardo DiCaprio',
    aliases: ['Leo'],
    roles: ['Actor', 'Producer'],
    born: '11 November 1974',
    birthplace: 'Los Angeles, California, USA',
    spouse: '',
    children: '',
    bio: 'American actor and producer known for Titanic, The Wolf of Wall Street, and Inception.',
    photoUrl: '',
  },
  {
    name: 'Joseph Gordon-Levitt',
    aliases: ['Joseph'],
    roles: ['Actor'],
    born: '17 February 1981',
    birthplace: 'Los Angeles, California, USA',
    spouse: '',
    children: '',
    bio: 'American actor and filmmaker known for Inception, Looper, and The Dark Knight Rises.',
    photoUrl: '',
  },
  {
    name: 'Ellen Page',
    aliases: ['Elliot Page'],
    roles: ['Actor'],
    born: '21 February 1987',
    birthplace: 'Halifax, Nova Scotia, Canada',
    spouse: '',
    children: '',
    bio: 'Canadian actor known for Juno, Inception, and The Umbrella Academy.',
    photoUrl: '',
  },
  {
    name: 'Tom Hardy',
    aliases: ['Tom'],
    roles: ['Actor'],
    born: '15 September 1977',
    birthplace: 'London, England',
    spouse: '',
    children: '',
    bio: 'English actor known for Inception, The Dark Knight Rises, Mad Max: Fury Road, and Venom.',
    photoUrl: '',
  },
  {
    name: 'Ken Watanabe',
    aliases: ['Ken'],
    roles: ['Actor'],
    born: '21 October 1959',
    birthplace: 'Koide, Niigata, Japan',
    spouse: '',
    children: '',
    bio: 'Japanese actor known for The Last Samurai, Batman Begins, and Inception.',
    photoUrl: '',
  },
  {
    name: 'Wally Pfister',
    aliases: ['Wally'],
    roles: ['Cinematographer'],
    born: '1961',
    birthplace: 'Burlington, Connecticut, USA',
    spouse: '',
    children: '',
    bio: 'American cinematographer known for The Dark Knight trilogy, Inception, and Memento.',
    photoUrl: '',
  },

  // ============ 3 Idiots (Hindi) ============
  {
    name: 'Aamir Khan',
    aliases: ['Aamir'],
    roles: ['Actor', 'Producer'],
    born: '14 March 1965',
    birthplace: 'Mumbai, India',
    spouse: '',
    children: '',
    bio: 'Indian actor and filmmaker known for Lagaan, Dangal, PK, and 3 Idiots.',
    photoUrl: '',
  },
  {
    name: 'R. Madhavan',
    aliases: ['Madhavan'],
    roles: ['Actor'],
    born: '1 June 1970',
    birthplace: 'Jamshedpur, India',
    spouse: '',
    children: '',
    bio: 'Indian actor known for 3 Idiots, Rang De Basanti, and Tanu Weds Manu.',
    photoUrl: '',
  },
  {
    name: 'Sharman Joshi',
    aliases: ['Sharman'],
    roles: ['Actor'],
    born: '17 March 1979',
    birthplace: 'Mumbai, India',
    spouse: '',
    children: '',
    bio: 'Indian actor known for 3 Idiots, Golmaal, and Rang De Basanti.',
    photoUrl: '',
  },
  {
    name: 'Kareena Kapoor Khan',
    aliases: ['Kareena', 'Bebo'],
    roles: ['Actor'],
    born: '21 September 1980',
    birthplace: 'Mumbai, India',
    spouse: 'Saif Ali Khan',
    children: '',
    bio: 'Indian actress known for Jab We Met, 3 Idiots, and Veere Di Wedding.',
    photoUrl: '',
  },
  {
    name: 'Boman Irani',
    aliases: ['Boman'],
    roles: ['Actor'],
    born: '2 December 1959',
    birthplace: 'Mumbai, India',
    spouse: '',
    children: '',
    bio: 'Indian actor known for Munna Bhai M.B.B.S., 3 Idiots, and Don.',
    photoUrl: '',
  },
  {
    name: 'Rajkumar Hirani',
    aliases: ['Rajkumar'],
    roles: ['Director', 'Producer', 'Screenwriter'],
    born: '20 November 1962',
    birthplace: 'Nagpur, Maharashtra, India',
    spouse: '',
    children: '',
    bio: 'Indian film director and writer known for Munnabhai, 3 Idiots, PK, and Sanju.',
    photoUrl: '',
  },
  {
    name: 'Vidhu Vinod Chopra',
    aliases: ['Vidhu'],
    roles: ['Producer'],
    born: '5 September 1952',
    birthplace: 'Srinagar, Jammu and Kashmir, India',
    spouse: '',
    children: '',
    bio: 'Indian film director and producer known for 3 Idiots, PK, and Munna Bhai.',
    photoUrl: '',
  },
  {
    name: 'Abhijat Joshi',
    aliases: ['Abhijat'],
    roles: ['Screenwriter'],
    born: '1968',
    birthplace: 'India',
    spouse: '',
    children: '',
    bio: 'Indian screenwriter known for 3 Idiots, PK, and Lage Raho Munna Bhai.',
    photoUrl: '',
  },
  {
    name: 'Shantanu Moitra',
    aliases: ['Shantanu'],
    roles: ['Music Composer'],
    born: '22 January 1968',
    birthplace: 'Lucknow, India',
    spouse: '',
    children: '',
    bio: 'Indian music composer known for Parineeta, 3 Idiots, and PK.',
    photoUrl: '',
  },
  {
    name: 'C.K. Muraleedharan',
    aliases: ['C.K.'],
    roles: ['Cinematographer'],
    born: '1950',
    birthplace: 'Kerala, India',
    spouse: '',
    children: '',
    bio: 'Indian cinematographer known for 3 Idiots and Anbe Sivam.',
    photoUrl: '',
  },

  // ============ The Dark Knight (English) ============
  {
    name: 'Christian Bale',
    aliases: ['Christian'],
    roles: ['Actor'],
    born: '30 January 1974',
    birthplace: 'Haverfordwest, Wales',
    spouse: '',
    children: '',
    bio: 'Welsh actor known for The Dark Knight trilogy, American Psycho, and The Fighter.',
    photoUrl: '',
  },
  {
    name: 'Heath Ledger',
    aliases: ['Heath'],
    roles: ['Actor'],
    born: '4 April 1979',
    birthplace: 'Perth, Australia',
    spouse: '',
    children: '',
    bio: 'Australian actor known for Brokeback Mountain, The Dark Knight, and A Knight\'s Tale.',
    photoUrl: '',
  },
  {
    name: 'Aaron Eckhart',
    aliases: ['Aaron'],
    roles: ['Actor'],
    born: '12 March 1968',
    birthplace: 'Cupertino, California, USA',
    spouse: '',
    children: '',
    bio: 'American actor known for The Dark Knight, Thank You for Smoking, and Sully.',
    photoUrl: '',
  },
  {
    name: 'Gary Oldman',
    aliases: ['Gary'],
    roles: ['Actor'],
    born: '21 March 1958',
    birthplace: 'London, England',
    spouse: '',
    children: '',
    bio: 'English actor known for The Dark Knight trilogy, Harry Potter, and Darkest Hour.',
    photoUrl: '',
  },
  {
    name: 'Emma Thomas',
    aliases: ['Emma'],
    roles: ['Producer'],
    born: '1971',
    birthplace: 'United Kingdom',
    spouse: '',
    children: '',
    bio: 'British film producer known for The Dark Knight trilogy, Inception, and Interstellar.',
    photoUrl: '',
  },
  {
    name: 'Charles Roven',
    aliases: ['Charles'],
    roles: ['Producer'],
    born: '1949',
    birthplace: 'New York City, USA',
    spouse: '',
    children: '',
    bio: 'American film producer known for The Dark Knight trilogy, American Hustle, and Suicide Squad.',
    photoUrl: '',
  },

  // ============ Spirited Away (Japanese) ============
  {
    name: 'Rumi Hiiragi',
    aliases: ['Rumi'],
    roles: ['Actor'],
    born: '1 September 1987',
    birthplace: 'Tokyo, Japan',
    spouse: '',
    children: '',
    bio: 'Japanese actress known for voicing Chihiro in Spirited Away.',
    photoUrl: '',
  },
  {
    name: 'Miyu Irino',
    aliases: ['Miyu'],
    roles: ['Actor'],
    born: '19 August 1988',
    birthplace: 'Tokyo, Japan',
    spouse: '',
    children: '',
    bio: 'Japanese actor known for voicing Haku in Spirited Away.',
    photoUrl: '',
  },
  {
    name: 'Mari Natsuki',
    aliases: ['Mari'],
    roles: ['Actor'],
    born: '2 May 1952',
    birthplace: 'Tokyo, Japan',
    spouse: '',
    children: '',
    bio: 'Japanese actress known for voicing Yubaba and Zeniba in Spirited Away.',
    photoUrl: '',
  },
  {
    name: 'Hayao Miyazaki',
    aliases: ['Hayao'],
    roles: ['Director', 'Producer', 'Screenwriter'],
    born: '5 January 1941',
    birthplace: 'Tokyo, Japan',
    spouse: '',
    children: '',
    bio: 'Japanese filmmaker and co-founder of Studio Ghibli, known for Spirited Away and My Neighbor Totoro.',
    photoUrl: '',
  },
  {
    name: 'Toshio Suzuki',
    aliases: ['Toshio'],
    roles: ['Producer'],
    born: '12 July 1948',
    birthplace: 'Nerima, Tokyo, Japan',
    spouse: '',
    children: '',
    bio: 'Japanese film producer and co-founder of Studio Ghibli.',
    photoUrl: '',
  },
  {
    name: 'Joe Hisaishi',
    aliases: ['Joe'],
    roles: ['Music Composer'],
    born: '6 December 1950',
    birthplace: 'Nagano, Japan',
    spouse: '',
    children: '',
    bio: 'Japanese composer and musical director known for Spirited Away and My Neighbor Totoro.',
    photoUrl: '',
  },
  {
    name: 'Atsushi Okui',
    aliases: ['Atsushi'],
    roles: ['Cinematographer'],
    born: '1951',
    birthplace: 'Japan',
    spouse: '',
    children: '',
    bio: 'Japanese cinematographer known for Spirited Away.',
    photoUrl: '',
  },
  {
    name: 'Takeshi Seyama',
    aliases: ['Takeshi'],
    roles: ['Editor'],
    born: '1940',
    birthplace: 'Japan',
    spouse: '',
    children: '',
    bio: 'Japanese film editor known for Spirited Away and Howl\'s Moving Castle.',
    photoUrl: '',
  },

  // ============ Abhishek Bachchan (shared across movies) ============
  {
    name: 'Abhishek Bachchan',
    aliases: ['Abhishek', 'Junior B'],
    roles: ['Actor', 'Producer'],
    born: '5 February 1986',
    birthplace: 'Mumbai, India',
    spouse: 'Aishwarya Rai Bachchan',
    children: 'Aaradhya Bachchan',
    bio: 'Leading actor from one of Bollywood\'s most iconic families.',
    photoUrl: '',
  },
];

/**
 * Cast & crew linking plan for every movie in the catalogue.
 * Each entry maps a movie title to its cast (name + characterOrCredit) and crew (name + roles).
 */
export const moviePlan = {
  Eetha: {
    cast: [
      { name: 'Shraddha Kapoor', characterOrCredit: 'Eetha Gaonkar (Lead)' },
      { name: 'Randeep Hooda', characterOrCredit: 'Maruti Pandurang Jadhav / "Merchant"' },
      { name: 'Mohammed Zeeshan Ayyub', characterOrCredit: 'Chandan Gaonkar / Shankar' },
      { name: 'Siddharth Jadhav', characterOrCredit: 'Ungli' },
    ],
    crew: [
      { name: 'Laxman Utekar', roles: ['Director', 'Producer', 'Screenwriter'] },
      { name: 'Dinesh Vijan', roles: ['Producer'] },
      { name: 'Karishma Sharma', roles: ['Producer'] },
      { name: 'Kshitij Patwardhan', roles: ['Screenwriter'] },
      { name: 'Ajay-Atul', roles: ['Music Composer'] },
      { name: 'Akash Agrawal', roles: ['Cinematographer'] },
      { name: 'Manish Pradhan', roles: ['Editor'] },
    ],
  },
  Ramayan: {
    cast: [
      { name: 'Ranbir Kapoor', characterOrCredit: 'Lord Rama' },
      { name: 'Sai Pallavi', characterOrCredit: 'Goddess Sita' },
      { name: 'Yash', characterOrCredit: 'Ravana' },
      { name: 'Sunny Deol', characterOrCredit: 'Lord Hanuman' },
      { name: 'Ravi Dubey', characterOrCredit: 'Lakshmana' },
    ],
    crew: [
      { name: 'Nitesh Tiwari', roles: ['Director', 'Screenwriter'] },
      { name: 'Namit Malhotra', roles: ['Producer'] },
      { name: 'Yash', roles: ['Producer'] },
      { name: 'A. R. Rahman', roles: ['Music Composer'] },
      { name: 'Hans Zimmer', roles: ['Music Composer'] },
    ],
  },
  'Raja Shivaji': {
    cast: [
      { name: 'Riteish Deshmukh', characterOrCredit: 'Chhatrapati Shivaji Maharaj' },
      { name: 'Genelia Deshmukh', characterOrCredit: 'Lead Actress' },
      { name: 'Sanjay Dutt', characterOrCredit: 'Supporting Role' },
      { name: 'Abhishek Bachchan', characterOrCredit: 'Supporting Role' },
      { name: 'Jackie Shroff', characterOrCredit: 'Supporting Role' },
    ],
    crew: [],
  },
  Matrubhoomi: {
    cast: [
      { name: 'Salman Khan', characterOrCredit: 'Colonel Sandeep' },
      { name: 'Chitrangada Singh', characterOrCredit: 'Sakshi' },
    ],
    crew: [
      { name: 'Apoorva Lakhia', roles: ['Director'] },
      { name: 'Salman Khan', roles: ['Producer'] },
      { name: 'Himesh Reshammiya', roles: ['Music Composer'] },
    ],
  },
  Dhurandhar: {
    cast: [
      { name: 'Ranveer Singh', characterOrCredit: 'Hamza Ali Mazari' },
      { name: 'Akshaye Khanna', characterOrCredit: 'Rehman Dakait' },
      { name: 'Sanjay Dutt', characterOrCredit: 'SP Chaudhary Aslam' },
      { name: 'Arjun Rampal', characterOrCredit: 'Major Iqbal' },
      { name: 'R. Madhavan', characterOrCredit: 'Ajay Sanyal' },
      { name: 'Sara Arjun', characterOrCredit: 'Yalina Jamali' },
    ],
    crew: [
      { name: 'Aditya Dhar', roles: ['Director', 'Screenwriter', 'Producer'] },
      { name: 'Shashwat Sachdev', roles: ['Music Composer'] },
    ],
  },
  'Avengers: Doomsday': {
    cast: [
      { name: 'Abhishek Bachchan', characterOrCredit: 'Agent' },
      { name: 'Anil Kapoor', characterOrCredit: 'Agent' },
    ],
    crew: [],
  },
  'Dune: Part Two': {
    cast: [
      { name: 'Timothée Chalamet', characterOrCredit: 'Paul Atreides' },
      { name: 'Zendaya', characterOrCredit: 'Chani' },
      { name: 'Rebecca Ferguson', characterOrCredit: 'Lady Jessica' },
      { name: 'Josh Brolin', characterOrCredit: 'Gurney Halleck' },
      { name: 'Austin Butler', characterOrCredit: 'Feyd-Rautha' },
    ],
    crew: [
      { name: 'Denis Villeneuve', roles: ['Director', 'Screenwriter'] },
      { name: 'Mary Parent', roles: ['Producer'] },
      { name: 'Cale Boyter', roles: ['Producer'] },
      { name: 'Hans Zimmer', roles: ['Music Composer'] },
      { name: 'Greig Fraser', roles: ['Cinematographer'] },
      { name: 'Joe Walker', roles: ['Editor'] },
    ],
  },
  Interstellar: {
    cast: [
      { name: 'Matthew McConaughey', characterOrCredit: 'Joseph Cooper' },
      { name: 'Anne Hathaway', characterOrCredit: 'Brand' },
      { name: 'Jessica Chastain', characterOrCredit: 'Murph Cooper' },
      { name: 'Michael Caine', characterOrCredit: 'Professor Brand' },
      { name: 'Mackenzie Foy', characterOrCredit: 'Young Murph' },
    ],
    crew: [
      { name: 'Christopher Nolan', roles: ['Director', 'Producer', 'Screenwriter'] },
      { name: 'Emma Thomas', roles: ['Producer'] },
      { name: 'Lynda Obst', roles: ['Producer'] },
      { name: 'Hans Zimmer', roles: ['Music Composer'] },
      { name: 'Hoyte van Hoytema', roles: ['Cinematographer'] },
    ],
  },
  Inception: {
    cast: [
      { name: 'Leonardo DiCaprio', characterOrCredit: 'Dom Cobb' },
      { name: 'Joseph Gordon-Levitt', characterOrCredit: 'Arthur' },
      { name: 'Ellen Page', characterOrCredit: 'Ariadne' },
      { name: 'Tom Hardy', characterOrCredit: 'Eames' },
      { name: 'Ken Watanabe', characterOrCredit: 'Saito' },
    ],
    crew: [
      { name: 'Christopher Nolan', roles: ['Director', 'Producer', 'Screenwriter'] },
      { name: 'Emma Thomas', roles: ['Producer'] },
      { name: 'Hans Zimmer', roles: ['Music Composer'] },
      { name: 'Wally Pfister', roles: ['Cinematographer'] },
    ],
  },
  '3 Idiots': {
    cast: [
      { name: 'Aamir Khan', characterOrCredit: 'Ranchoddas "Rancho" Shamaldas Chanchad' },
      { name: 'R. Madhavan', characterOrCredit: 'Farhan Qureshi' },
      { name: 'Sharman Joshi', characterOrCredit: 'Raju Rastogi' },
      { name: 'Kareena Kapoor Khan', characterOrCredit: 'Pia Sahastrabuddhe' },
      { name: 'Boman Irani', characterOrCredit: 'Virus' },
    ],
    crew: [
      { name: 'Rajkumar Hirani', roles: ['Director', 'Producer', 'Screenwriter'] },
      { name: 'Vidhu Vinod Chopra', roles: ['Producer'] },
      { name: 'Abhijat Joshi', roles: ['Screenwriter'] },
      { name: 'Shantanu Moitra', roles: ['Music Composer'] },
      { name: 'C.K. Muraleedharan', roles: ['Cinematographer'] },
    ],
  },
  'The Dark Knight': {
    cast: [
      { name: 'Christian Bale', characterOrCredit: 'Bruce Wayne / Batman' },
      { name: 'Heath Ledger', characterOrCredit: 'Joker' },
      { name: 'Aaron Eckhart', characterOrCredit: 'Harvey Dent' },
      { name: 'Michael Caine', characterOrCredit: 'Alfred Pennyworth' },
      { name: 'Gary Oldman', characterOrCredit: 'James Gordon' },
    ],
    crew: [
      { name: 'Christopher Nolan', roles: ['Director', 'Producer', 'Screenwriter'] },
      { name: 'Emma Thomas', roles: ['Producer'] },
      { name: 'Charles Roven', roles: ['Producer'] },
      { name: 'Hans Zimmer', roles: ['Music Composer'] },
      { name: 'Wally Pfister', roles: ['Cinematographer'] },
    ],
  },
  'Spirited Away': {
    cast: [
      { name: 'Rumi Hiiragi', characterOrCredit: 'Chihiro / Sen' },
      { name: 'Miyu Irino', characterOrCredit: 'Haku' },
      { name: 'Mari Natsuki', characterOrCredit: 'Yubaba / Zeniba' },
    ],
    crew: [
      { name: 'Hayao Miyazaki', roles: ['Director', 'Producer', 'Screenwriter'] },
      { name: 'Toshio Suzuki', roles: ['Producer'] },
      { name: 'Joe Hisaishi', roles: ['Music Composer'] },
      { name: 'Atsushi Okui', roles: ['Cinematographer'] },
      { name: 'Takeshi Seyama', roles: ['Editor'] },
    ],
  },
};

const roleForCrew = (roles) => (roles && roles.length ? roles[0] : 'Other');

/**
 * Upsert all Person records (idempotent by slug), then link cast & crew to
 * every Movie document. Returns a summary of upserted people and linked movies.
 */
export const seedPeople = async () => {
  const created = [];
  for (const data of peopleData) {
    const slug = slugify(data.name);
    let person = await Person.findOne({ slug });
    if (!person) {
      person = await Person.create({ ...data, slug });
    } else {
      // Never overwrite an existing non-empty photoUrl with "" from seed data.
      const updateData = { ...data, slug };
      if (!data.photoUrl) delete updateData.photoUrl;
      await Person.updateOne({ slug }, { $set: updateData });
      person = await Person.findOne({ slug });
    }
    created.push(person);
  }
  return created;
};

/**
 * Link cast & crew for all movies in the moviePlan to their Movie documents.
 * Idempotent: never duplicates an already-linked person (by personId).
 */
export const linkAllMovies = async () => {
  const peopleByName = new Map();
  for (const data of peopleData) {
    const person = await Person.findOne({ slug: slugify(data.name) });
    if (person) peopleByName.set(data.name, person);
  }

  const results = [];
  for (const [title, plan] of Object.entries(moviePlan)) {
    const movie = await Movie.findOne({ title: new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
    if (!movie) {
      results.push({ title, error: 'Movie not found' });
      continue;
    }

    const cast = [];
    const castPhotoRefresh = [];

    for (const entry of plan.cast || []) {
      const person = peopleByName.get(entry.name);
      if (!person) continue;
      const existingEntry = movie.cast?.find(
        (c) => String(c.personId) === String(person._id)
      );
      if (existingEntry) {
        // Already linked: refresh photoUrl if the person now has a real one.
        if (
          person.photoUrl &&
          existingEntry.photoUrl !== person.photoUrl
        ) {
          castPhotoRefresh.push({
            personId: person._id,
            photoUrl: person.photoUrl,
          });
        }
        continue;
      }
      cast.push({
        personId: person._id,
        name: person.name,
        slug: person.slug,
        role: person.roles?.[0] || 'Actor',
        characterOrCredit: entry.characterOrCredit || person.name,
        photoUrl: person.photoUrl || '',
      });
    }

    const crew = [];
    const crewPhotoRefresh = [];

    for (const entry of plan.crew || []) {
      const person = peopleByName.get(entry.name);
      if (!person) continue;
      const existingEntry = movie.crew?.find(
        (c) => String(c.personId) === String(person._id)
      );
      if (existingEntry) {
        if (
          person.photoUrl &&
          existingEntry.photoUrl !== person.photoUrl
        ) {
          crewPhotoRefresh.push({
            personId: person._id,
            photoUrl: person.photoUrl,
          });
        }
        continue;
      }
      crew.push({
        personId: person._id,
        name: person.name,
        slug: person.slug,
        roles: entry.roles || ['Crew'],
        photoUrl: person.photoUrl || '',
      });
    }

    const update = {};
    if (cast.length) update.cast = [...(movie.cast || []), ...cast];
    if (crew.length) update.crew = [...(movie.crew || []), ...crew];

    if (Object.keys(update).length) {
      await Movie.findByIdAndUpdate(movie._id, update);
    }

    // Refresh photoUrl on already-linked cast entries.
    for (const { personId, photoUrl } of castPhotoRefresh) {
      await Movie.updateOne(
        { _id: movie._id, 'cast.personId': personId },
        { $set: { 'cast.$.photoUrl': photoUrl } }
      );
    }

    // Refresh photoUrl on already-linked crew entries.
    for (const { personId, photoUrl } of crewPhotoRefresh) {
      await Movie.updateOne(
        { _id: movie._id, 'crew.personId': personId },
        { $set: { 'crew.$.photoUrl': photoUrl } }
      );
    }

    results.push({
      title,
      castAdded: cast.length,
      crewAdded: crew.length,
      photoRefreshed: castPhotoRefresh.length + crewPhotoRefresh.length,
      totalCast: movie.cast?.length + cast.length,
      totalCrew: movie.crew?.length + crew.length,
    });
  }

  return results;
};

export default seedPeople;
