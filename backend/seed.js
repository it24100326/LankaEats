const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const dns = require('dns');

dotenv.config();

// Use Google DNS to resolve MongoDB Atlas SRV records
dns.setServers(['8.8.8.8', '8.8.4.4']);

const User = require('./models/User');
const MenuItem = require('./models/MenuItem');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await MenuItem.deleteMany({});
    console.log('🗑️  Cleared existing users and menu items');

    // Create admin user
    const admin = await User.create({
      name: 'Admin LankaEats',
      email: 'admin@admin.com',
      password: 'admin123',
      role: 'admin',
    });

    // Create regular user
    const regularUser = await User.create({
      name: 'Test User',
      email: 'user@user.com',
      password: 'user123',
      role: 'user',
    });

    console.log(`👤 Created admin: ${admin.email}`);
    console.log(`👤 Created user: ${regularUser.email}`);

    // Seed menu items — 20 authentic Sri Lankan dishes
    const menuItems = [
      // ─── RICE (4 items) ─────────────────────────────────────
      {
        name: 'Rice & Curry Plate',
        description: 'Traditional Sri Lankan rice with an assortment of curries — dhal, jackfruit, tempered pol sambol, and papadam. A truly authentic island experience served on a banana leaf.',
        category: 'Rice',
        price: 450,
        image: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 15,
        restaurant: 'Lak Sathosa',
      },
      {
        name: 'Special Fried Rice',
        description: 'Aromatic basmati fried rice tossed with succulent prawns, chicken strips, mixed vegetables, and a secret blend of Lankan spices. Served with chilli paste and papadam.',
        category: 'Rice',
        price: 680,
        image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 20,
        restaurant: 'Serendip Street Kitchen',
      },
      {
        name: 'Lamprais',
        description: 'Dutch-Burgher heritage dish — rice cooked in rich meat stock, paired with frikkadels, ash plantain, eggplant moju, and seeni sambol, wrapped in banana leaf and baked.',
        category: 'Rice',
        price: 850,
        image: 'https://images.unsplash.com/photo-1574484284002-952d92456975?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 35,
        restaurant: 'Dutch Burgher Kitchen',
      },
      {
        name: 'Chicken Biryani',
        description: 'Fragrant basmati rice layered with spiced chicken, caramelized onions, saffron, and fresh herbs. Slow-cooked to perfection in the Jaffna style with raita on the side.',
        category: 'Rice',
        price: 750,
        image: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 30,
        restaurant: 'Colombo Spice House',
      },

      // ─── CURRY (3 items) ────────────────────────────────────
      {
        name: 'Fish Ambulthiyal',
        description: 'Signature dry fish curry from the Southern Province, cooked with goraka (Ceylon sour plum), black pepper, pandan leaves, and aromatic spices. Bold and tangy.',
        category: 'Curry',
        price: 750,
        image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae98d?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 30,
        restaurant: 'Galle Fort Kitchen',
      },
      {
        name: 'Chicken Ceylon Curry',
        description: 'Sri Lankan-style chicken curry simmered in roasted curry powder, coconut milk, curry leaves, and pandan. Slow-cooked until the chicken is fall-off-the-bone tender.',
        category: 'Curry',
        price: 620,
        image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 25,
        restaurant: 'Amma\'s Kitchen',
      },
      {
        name: 'Beetroot & Dhal Curry',
        description: 'Vibrant vegetarian combo — creamy tempered dhal and earthy beetroot curry cooked in coconut milk with mustard seeds, fenugreek, and dried chillies.',
        category: 'Curry',
        price: 380,
        image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 20,
        restaurant: 'Green Leaf Bistro',
      },

      // ─── KOTTU (3 items) ────────────────────────────────────
      {
        name: 'Chicken Kottu Roti',
        description: 'Sri Lanka\'s most beloved street food — shredded godamba roti stir-fried with tender chicken, vegetables, eggs, and aromatic spices on a sizzling hot plate.',
        category: 'Kottu',
        price: 580,
        image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 20,
        restaurant: 'Serendip Street Kitchen',
      },
      {
        name: 'Cheese Kottu Special',
        description: 'The ultimate comfort food — classic chicken kottu topped with a generous layer of melted mozzarella cheese, served with spicy gravy and crispy papadam.',
        category: 'Kottu',
        price: 780,
        image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 25,
        restaurant: 'Colombo Spice House',
      },
      {
        name: 'Vegetable Kottu',
        description: 'A hearty vegetarian kottu loaded with fresh vegetables, leeks, carrots, and cabbage, stir-fried with shredded roti and a medley of Lankan spices.',
        category: 'Kottu',
        price: 450,
        image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 18,
        restaurant: 'Green Leaf Bistro',
      },

      // ─── HOPPERS (3 items) ──────────────────────────────────
      {
        name: 'Egg Hoppers',
        description: 'Crispy bowl-shaped rice flour crepes with a perfectly cooked egg in the center. Served with coconut sambol, lunumiris, and seeni sambol. A Sri Lankan breakfast classic.',
        category: 'Hoppers',
        price: 320,
        image: 'https://images.unsplash.com/photo-1630383249896-483b1fbfd0ad?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 10,
        restaurant: 'Amma\'s Kitchen',
      },
      {
        name: 'String Hoppers & Dhal',
        description: 'Delicate steamed rice noodle nests (indi appa) served with creamy dhal curry, coconut sambol, and pol roti. Perfect comfort food for breakfast or dinner.',
        category: 'Hoppers',
        price: 380,
        image: 'https://images.unsplash.com/photo-1626776876729-bab4369a5a5a?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 12,
        restaurant: 'Amma\'s Kitchen',
      },
      {
        name: 'Hopper Platter (6 pcs)',
        description: 'A curated platter of six hoppers — 2 plain, 2 egg, and 2 milk hoppers — served with an array of sambols, katta sambol, and dhal for a complete hopper experience.',
        category: 'Hoppers',
        price: 550,
        image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 15,
        restaurant: 'Dutch Burgher Kitchen',
      },

      // ─── SEAFOOD (3 items) ──────────────────────────────────
      {
        name: 'Devilled Prawns',
        description: 'Fresh king prawns tossed in a fiery Sri Lankan devilled sauce with capsicum, onions, tomatoes, and green chillies. A coastal delicacy bursting with flavour.',
        category: 'Seafood',
        price: 1200,
        image: 'https://images.unsplash.com/photo-1559847844-5315695dadae?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 25,
        restaurant: 'Negombo Fish House',
      },
      {
        name: 'Grilled Jumbo Prawns',
        description: 'Succulent jumbo tiger prawns marinated in garlic butter, lime, and Lankan spices, grilled to smoky perfection. Served with herbed rice and garden salad.',
        category: 'Seafood',
        price: 1500,
        image: 'https://images.unsplash.com/photo-1580476262798-bddd9f4b7369?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 30,
        restaurant: 'Negombo Fish House',
      },
      {
        name: 'Cuttlefish Curry',
        description: 'Tender cuttlefish rings slow-cooked in a rich coconut gravy with goraka, turmeric, and roasted curry powder. A Southern coastal specialty from Matara.',
        category: 'Seafood',
        price: 980,
        image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 28,
        restaurant: 'Galle Fort Kitchen',
      },

      // ─── DESSERT (2 items) ──────────────────────────────────
      {
        name: 'Watalappan',
        description: 'Silky smooth Sri Lankan coconut custard pudding infused with kithul jaggery, cardamom, nutmeg, and topped with roasted cashews. A treasured Malay-influenced dessert.',
        category: 'Dessert',
        price: 280,
        image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 5,
        restaurant: 'Sweet Ceylon',
      },
      {
        name: 'Kavum & Kokis Platter',
        description: 'Traditional Sri Lankan New Year sweets — golden oil cakes (kavum) and crispy lace cookies (kokis) made with rice flour and coconut milk. A festive delight.',
        category: 'Dessert',
        price: 350,
        image: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 5,
        restaurant: 'Sweet Ceylon',
      },

      // ─── DRINKS (2 items) ───────────────────────────────────
      {
        name: 'King Coconut',
        description: 'Fresh thambili (king coconut) water served chilled — nature\'s ultimate hydration drink, straight from the tropical paradise of Sri Lanka. Pure and refreshing.',
        category: 'Drinks',
        price: 150,
        image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 3,
        restaurant: 'Island Refreshments',
      },
      {
        name: 'Ceylon Iced Tea',
        description: 'Premium high-grown Ceylon tea brewed with cinnamon and cardamom, sweetened with kithul treacle, and served over ice with a slice of lime. Smooth and aromatic.',
        category: 'Drinks',
        price: 220,
        image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&h=400&fit=crop',
        isAvailable: true,
        preparationTime: 5,
        restaurant: 'Island Refreshments',
      },
    ];

    await MenuItem.insertMany(menuItems);
    console.log(`🍛 Seeded ${menuItems.length} menu items`);
    console.log('\n✅ Database seeding completed successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin credentials: admin@admin.com / admin123');
    console.log('User credentials:  user@user.com / user123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`\nCategories seeded:`);
    console.log(`  🍚 Rice: 4 items`);
    console.log(`  🍛 Curry: 3 items`);
    console.log(`  🥘 Kottu: 3 items`);
    console.log(`  🫓 Hoppers: 3 items`);
    console.log(`  🦐 Seafood: 3 items`);
    console.log(`  🍮 Dessert: 2 items`);
    console.log(`  🥥 Drinks: 2 items`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  }
};

seedData();
