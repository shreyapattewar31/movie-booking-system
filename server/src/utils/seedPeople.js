import Person from '../models/Person.js';
import Movie from '../models/Movie.js';

/**
 * Seed sample Indian cinema personalities
 * Returns array of created/existing people for linking to movies
 */
export const seedPeople = async () => {
  const peopleData = [
    {
      name: 'Shah Rukh Khan',
      aliases: ['SRK', 'Shahrukh Khan', 'King Khan'],
      roles: ['Actor', 'Producer'],
      born: '2 November 1965',
      birthplace: 'Delhi, India',
      spouse: 'Gauri Khan',
      children: 'Aryan Khan, Suhana Khan, AbRam Khan',
      bio: 'Bollywood superstar known for blockbuster romantic films and powerful performances. One of the most decorated actors in Indian cinema.',
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop',
    },
    {
      name: 'Deepika Padukone',
      aliases: ['Deepika', 'DP'],
      roles: ['Actor', 'Producer'],
      born: '5 January 1986',
      birthplace: 'Copenhagen, Denmark',
      spouse: 'Ranveer Singh',
      children: '',
      bio: 'Talented actress known for diverse roles in Indian and Hollywood films. Winner of multiple awards for her performances.',
      photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=500&fit=crop',
    },
    {
      name: 'Suhana Khan',
      aliases: ['Suhana'],
      roles: ['Actor'],
      born: '28 May 2000',
      birthplace: 'Mumbai, India',
      spouse: '',
      children: '',
      bio: 'Aspiring actress and daughter of Shah Rukh Khan. Known for her social media presence and upcoming film projects.',
      photoUrl: 'https://images.unsplash.com/photo-1517849845537-1d51a20414de?w=400&h=500&fit=crop',
    },
    {
      name: 'Abhishek Bachchan',
      aliases: ['Abhishek', 'Junior B'],
      roles: ['Actor', 'Producer'],
      born: '5 February 1986',
      birthplace: 'Mumbai, India',
      spouse: 'Aishwarya Rai Bachchan',
      children: 'Aaradhya Bachchan',
      bio: 'Leading actor from one of Bollywood\'s most iconic families. Known for versatile performances across genres.',
      photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=500&fit=crop',
    },
    {
      name: 'Anil Kapoor',
      aliases: ['Anil', 'Anil K'],
      roles: ['Actor', 'Producer'],
      born: '24 December 1956',
      birthplace: 'Mumbai, India',
      spouse: 'Sunita Kapoor',
      children: 'Sonam Kapoor, Rhea Kapoor, Harshvardhan Kapoor',
      bio: 'Evergreen actor with a career spanning several decades. Known for his charm and performances in romantic and action films.',
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop',
    },
    {
      name: 'Siddharth Anand',
      aliases: ['Siddharth', 'S. Anand'],
      roles: ['Director', 'Producer', 'Screenwriter'],
      born: '1973',
      birthplace: 'Mumbai, India',
      spouse: '',
      children: '',
      bio: 'Acclaimed Bollywood director known for high-octane action thrillers and romantic dramas. Director of multiple box office hits.',
      photoUrl: 'https://images.unsplash.com/photo-1517849845537-1d51a20414de?w=400&h=500&fit=crop',
    },
    {
      name: 'Gauri Khan',
      aliases: ['Gauri', 'Gauri Khan Chheda'],
      roles: ['Interior Designer', 'Producer'],
      born: '8 October 1965',
      birthplace: 'Mumbai, India',
      spouse: 'Shah Rukh Khan',
      children: 'Aryan Khan, Suhana Khan, AbRam Khan',
      bio: 'Renowned interior designer and entrepreneur. Co-founder of multiple lifestyle brands.',
      photoUrl: 'https://images.unsplash.com/photo-1534535173927-7a5aa2173d3e?w=400&h=500&fit=crop',
    },
    // Raja Shivaji Lead Cast
    {
      name: 'Riteish Deshmukh',
      aliases: ['Riteish Vilasrao Deshmukh', 'Riteish'],
      roles: ['Actor'],
      born: '17 December 1978',
      birthplace: 'Latur, Maharashtra, India',
      spouse: 'Genelia Deshmukh',
      children: 'Riaan Deshmukh, Rahyl Deshmukh',
      bio: 'Versatile Marathi and Hindi film actor known for comedy and romantic roles. Recipient of National Film Award and Filmfare Awards.',
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop',
    },
    {
      name: 'Genelia Deshmukh',
      aliases: ['Genelia D\'Souza', 'Genelia'],
      roles: ['Actor'],
      born: '5 August 1987',
      birthplace: 'Bangalore, India',
      spouse: 'Riteish Deshmukh',
      children: 'Riaan Deshmukh, Rahyl Deshmukh',
      bio: 'Tamil, Telugu, Marathi and Hindi films actress. Known for her performances in romantic dramas and family films.',
      photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=500&fit=crop',
    },
    {
      name: 'Sanjay Dutt',
      aliases: ['Sanj', 'Khalnayak'],
      roles: ['Actor'],
      born: '29 July 1959',
      birthplace: 'Mumbai, India',
      spouse: 'Manyata Dutt',
      children: 'Shahraan Dutt, Iqra Dutt',
      bio: 'Bollywood action star known for powerful performances in films spanning four decades. Winner of several national and international awards.',
      photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=500&fit=crop',
    },
    {
      name: 'Jackie Shroff',
      aliases: ['Jagannath Shroff', 'Jackie'],
      roles: ['Actor'],
      born: '21 February 1957',
      birthplace: 'Mumbai, India',
      spouse: 'Ayesha Shroff',
      children: 'Tiger Shroff, Krishna Shroff',
      bio: 'Iconic Indian film actor and film producer. Known for his roles in action films and his distinctive husky voice.',
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop',
    },
  ];

  const created = [];
  for (const data of peopleData) {
    const slug = data.name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]/g, '')
      .replace(/-+/g, '-');

    // Upsert: check if exists by slug
    let person = await Person.findOne({ slug });
    
    if (!person) {
      person = await Person.create({ ...data, slug });
    }
    
    created.push(person);
  }

  return created;
};

/**
 * Link people to Raja Shivaji movie
 * Idempotent: won't duplicate if already linked
 */
export const linkRajaShivajiCast = async () => {
  try {
    // Find or create Raja Shivaji movie (assuming it exists)
    let movie = await Movie.findOne({ title: /raja.*shivaji/i });
    
    if (!movie) {
      console.log('Raja Shivaji movie not found in database');
      return { success: false, message: 'Movie not found' };
    }

    // Cast members to link (from seedPeople above)
    const castNames = [
      'Riteish Deshmukh',
      'Genelia Deshmukh',
      'Sanjay Dutt',
      'Abhishek Bachchan',
      'Jackie Shroff',
    ];

    // For each cast member, find the person and add to movie's cast array
    for (const castName of castNames) {
      const person = await Person.findOne({ name: castName });
      
      if (!person) {
        console.log(`Person "${castName}" not found`);
        continue;
      }

      // Check if already in cast
      const alreadyInCast = movie.cast?.some((c) => String(c.personId) === String(person._id));
      
      if (!alreadyInCast) {
        movie.cast = movie.cast || [];
        movie.cast.push({
          personId: person._id,
          name: person.name,
          slug: person.slug,
          role: 'Actor',
          characterOrCredit: person.name, // Can be customized per movie
          photoUrl: person.photoUrl,
        });
      }
    }

    await movie.save();
    
    return {
      success: true,
      message: `Linked ${castNames.length} cast members to ${movie.title}`,
      movieId: movie._id,
      castCount: movie.cast?.length || 0,
    };
  } catch (error) {
    console.error('Error linking Raja Shivaji cast:', error);
    return { success: false, error: error.message };
  }
};

export default seedPeople;

