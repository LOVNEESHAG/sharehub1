import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import path from 'path';
import db from './db.js';

export function seedDatabase() {
  console.log('Seeding ShareHub database with high-resolution photography & B2B SaaS metadata...');

  db.transaction(() => {
  // Clear tables in reverse dependency order
  db.prepare('DELETE FROM checklists').run();
  db.prepare('DELETE FROM need_offers').run();
  db.prepare('DELETE FROM need_posts').run();
  db.prepare('DELETE FROM borrow_requests').run();
  db.prepare('DELETE FROM item_conditions').run();
  db.prepare('DELETE FROM items').run();
  db.prepare('DELETE FROM users').run();

  const passwordHash = bcrypt.hashSync('Test1234', 10);

  // 1. Users with realistic community locations
  const user1 = db.prepare(`
    INSERT INTO users (name, email, phone, password_hash, location, is_verified)
    VALUES ('Amit Kumar', 'amit@example.com', '+91 98765 43210', ?, 'Palm Grove Heights, Sector 15, Noida', 1)
  `).run(passwordHash);

  const user2 = db.prepare(`
    INSERT INTO users (name, email, phone, password_hash, location, is_verified)
    VALUES ('Priya Sharma', 'priya@example.com', '+91 98765 43211', ?, 'DLF Phase 4, Sector 22, Gurgaon', 1)
  `).run(passwordHash);

  const user3 = db.prepare(`
    INSERT INTO users (name, email, phone, password_hash, location, is_verified)
    VALUES ('Rahul Verma', 'rahul@example.com', '+91 98765 43212', ?, 'Golf Course Enclave, Sector 12, Dwarka', 1)
  `).run(passwordHash);

  const uAmit = user1.lastInsertRowid;
  const uPriya = user2.lastInsertRowid;
  const uRahul = user3.lastInsertRowid;

  // 2. Items with high-res Unsplash photos matching each product
  const itemsData = [
    {
      owner_id: uAmit,
      title: 'Bosch GSB 600 Impact Drill (600W Professional)',
      description: 'Heavy-duty rotary impact drill with 13mm key chuck, forward/reverse operation, and depth gauge. Ideal for masonry drilling, wood mounting, and anchor installation.',
      category: 'tools',
      image_url: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=800&q=80',
      rental_fee: 50,
      deposit_amount: 500,
      deposit_note: 'Refundable on return with original chuck key and carrying case.',
      condition: {
        overall_condition: 'Good',
        cleanliness: 'Clean',
        completeness: 'All Parts Present',
        completeness_note: 'Auxiliary handle and 5 carbide drill bits included in box.',
        has_visible_damage: 0,
        damage_description: '',
        functional_status: 'Fully Working',
        additional_notes: 'Tested on masonry; carbon brushes inspected recently.',
        category_fields: { blade_sharpness: 'Sharp', rust_level: 'None', safety_ok: true }
      }
    },
    {
      owner_id: uAmit,
      title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
      description: 'The definitive software craftsmanship guide by Robert C. Martin. Hardcover edition with intact pages, chapter bookmarks, and pristine spine.',
      category: 'books',
      image_url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
      rental_fee: 0,
      deposit_amount: 100,
      deposit_note: 'Free community sharing. Small refundable deposit ensures zero page tearing or marking.',
      condition: {
        overall_condition: 'Like New',
        cleanliness: 'Clean',
        completeness: 'All Parts Present',
        completeness_note: '',
        has_visible_damage: 0,
        damage_description: '',
        functional_status: 'Fully Working',
        additional_notes: 'Zero highlighter marks or dog-eared pages.',
        category_fields: { cover_condition: 'Intact', page_condition: 'Clean', spine_condition: 'Tight' }
      }
    },
    {
      owner_id: uAmit,
      title: 'Epson Home Cinema 1080p FHD Projector (3300 Lumens)',
      description: 'High-brightness home theater projector supporting HDMI, dual audio, and 120-inch diagonal projection. Ideal for team presentations or weekend film screenings.',
      category: 'electronics',
      image_url: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80',
      rental_fee: 200,
      deposit_amount: 2000,
      deposit_note: 'Deposit required due to lamp replacement value. Inspected and lamp-meter logged before dispatch.',
      condition: {
        overall_condition: 'Good',
        cleanliness: 'Clean',
        completeness: 'All Parts Present',
        completeness_note: 'Includes 5m HDMI cable, power cord, and IR remote.',
        has_visible_damage: 0,
        damage_description: '',
        functional_status: 'Fully Working',
        additional_notes: 'Lamp life remaining exceeds 3,200 hours.',
        category_fields: { battery_health: 'Dead/NA', screen_condition: 'No Scratches', charger_included: true, power_on_test: 'Pass' }
      }
    },
    {
      owner_id: uPriya,
      title: 'Eco-Friendly High-Density Alignment Yoga Mat (6mm)',
      description: 'Non-slip dual-layer TPE workout mat with laser-etched posture alignment system. Shock-absorbing and odorless with carrying strap.',
      category: 'sports',
      image_url: 'https://images.unsplash.com/photo-1592432678016-e910b452f9a2?auto=format&fit=crop&w=800&q=80',
      rental_fee: 0,
      deposit_amount: 200,
      deposit_note: 'Complimentary neighborhood access. Kindly wipe with disinfectant cloth before return.',
      condition: {
        overall_condition: 'Good',
        cleanliness: 'Clean',
        completeness: 'All Parts Present',
        completeness_note: 'Includes quick-release nylon shoulder strap.',
        has_visible_damage: 0,
        damage_description: '',
        functional_status: 'Fully Working',
        additional_notes: 'Sanitized and rolled.',
        category_fields: { inflation: 'Proper', grip_condition: 'Good', size_notes: '183cm x 61cm standard' }
      }
    },
    {
      owner_id: uPriya,
      title: 'Inalsa Stand Mixer & Kitchen Master (1000W, 5L Stainless Bowl)',
      description: 'Planetary action stand mixer with 8-speed control, pulse function, whisk, dough hook, and die-cast beater. Great for festive baking and dough prep.',
      category: 'kitchen',
      image_url: 'https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?auto=format&fit=crop&w=800&q=80',
      rental_fee: 100,
      deposit_amount: 1000,
      deposit_note: 'Please wash attachments thoroughly. Full refund upon return of all 3 attachments.',
      condition: {
        overall_condition: 'Like New',
        cleanliness: 'Clean',
        completeness: 'All Parts Present',
        completeness_note: 'Whisk, dough hook, beater, and transparent splash guard included.',
        has_visible_damage: 0,
        damage_description: '',
        functional_status: 'Fully Working',
        additional_notes: 'Motor runs smooth on all speed settings.',
        category_fields: { nonstick_condition: 'Intact', stain_level: 'None', food_safe: true }
      }
    },
    {
      owner_id: uPriya,
      title: 'Black+Decker Dual-Action Electric Hedge Trimmer (550W)',
      description: '50cm precision dual-action hardened steel blades for crisp shrub trimming and garden maintenance. Built-in dual hand safety trigger.',
      category: 'garden',
      image_url: 'https://images.unsplash.com/photo-1599818471131-01be15b82875?auto=format&fit=crop&w=800&q=80',
      rental_fee: 80,
      deposit_amount: 600,
      deposit_note: 'Deposit returned immediately on checking blade teeth alignment.',
      condition: {
        overall_condition: 'Good',
        cleanliness: 'Minor Marks',
        completeness: 'All Parts Present',
        completeness_note: 'Includes protective blade sheath and 10m heavy extension wire.',
        has_visible_damage: 0,
        damage_description: '',
        functional_status: 'Fully Working',
        additional_notes: 'Blades freshly oiled with silicone lubricant.',
        category_fields: { blade_condition: 'Sharp', motor_working: 'Yes' }
      }
    },
    {
      owner_id: uRahul,
      title: 'Canon EOS 1500D DSLR Camera (24.1MP with 18-55mm IS II Lens)',
      description: 'High-clarity optical viewfinder DSLR with Digic 4+ processor, Wi-Fi pairing, 1080p recording, 32GB Class 10 SD card, high-capacity battery, and padded bag.',
      category: 'electronics',
      image_url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
      rental_fee: 300,
      deposit_amount: 3000,
      deposit_note: 'Deposit covers optics and sensor security. Lens checked during live handover and return.',
      condition: {
        overall_condition: 'Good',
        cleanliness: 'Clean',
        completeness: 'All Parts Present',
        completeness_note: 'Lens cap, UV filter, battery charger, neck strap, and Lowepro bag.',
        has_visible_damage: 0,
        damage_description: '',
        functional_status: 'Fully Working',
        additional_notes: 'Sensor clean, zero fungus on lens glass.',
        category_fields: { battery_health: 'Good', screen_condition: 'No Scratches', charger_included: true, power_on_test: 'Pass' }
      }
    },
    {
      owner_id: uRahul,
      title: 'SS Master 5000 English Willow Cricket Kit (Full Adult Size)',
      description: 'Professional grade cricket set with hand-crafted English Willow bat, lightweight batting pads, ventilated leather palm gloves, and heavy-duty wheelie bag.',
      category: 'sports',
      image_url: 'https://images.unsplash.com/photo-1531415074868-036b1c57e329?auto=format&fit=crop&w=800&q=80',
      rental_fee: 150,
      deposit_amount: 1500,
      deposit_note: 'Refunded on return of bat with no edge cracks and all protective guards intact.',
      condition: {
        overall_condition: 'Good',
        cleanliness: 'Minor Marks',
        completeness: 'All Parts Present',
        completeness_note: 'Bat, pair of leg pads, gloves, arm guard, thigh guard, and helmet.',
        has_visible_damage: 0,
        damage_description: '',
        functional_status: 'Fully Working',
        additional_notes: 'Bat is knocked, faced with scuff sheet, and ready for leather ball play.',
        category_fields: { inflation: 'Proper', grip_condition: 'Good', size_notes: 'Adult Men Full Size' }
      }
    }
  ];

  for (const item of itemsData) {
    const itemRes = db.prepare(`
      INSERT INTO items (owner_id, title, description, category, image_url, rental_fee, deposit_amount, deposit_note, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'available')
    `).run(
      item.owner_id,
      item.title,
      item.description,
      item.category,
      item.image_url,
      item.rental_fee,
      item.deposit_amount,
      item.deposit_note
    );

    const itemId = itemRes.lastInsertRowid;
    const cond = item.condition;

    db.prepare(`
      INSERT INTO item_conditions (
        item_id, overall_condition, cleanliness, completeness, completeness_note,
        has_visible_damage, damage_description, functional_status, additional_notes, category_fields
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      itemId,
      cond.overall_condition,
      cond.cleanliness,
      cond.completeness,
      cond.completeness_note,
      cond.has_visible_damage,
      cond.damage_description,
      cond.functional_status,
      cond.additional_notes,
      JSON.stringify(cond.category_fields)
    );
  }

  // 3. Realistic Community Requirements
  db.prepare(`
    INSERT INTO need_posts (user_id, title, description, category, urgency, status)
    VALUES (?, 'Looking for 4-Person Waterproof Camping Tent for Rishikesh Weekend', 'Heading out with family for a 2-day outdoor camping trip. Need a clean dome tent with rainfly and ground stakes.', 'sports', 'high', 'open')
  `).run(uRahul);

  db.prepare(`
    INSERT INTO need_posts (user_id, title, description, category, urgency, status)
    VALUES (?, 'Need Lightweight Windows Laptop with HDMI for Client Workshop', 'Conducting a 1-day product training session at Cyber City this Saturday. Need a reliable laptop with presentation tools.', 'electronics', 'medium', 'open')
  `).run(uPriya);

  console.log('Seed data inserted successfully!');
  })();
}

export function seedIfEmpty() {
  const row = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  if (!row || row.count === 0) {
    seedDatabase();
  }
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  seedDatabase();
}
