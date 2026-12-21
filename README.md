# BrutalEats API

## How to run

1. Install the libraries: `npm install`
2. Copy `.env.example` to `.env`
3. Start MongoDB (Part 1, step 5 on the assignment page)
4. Add sample data: `npm run seed`
5. Start the server: `npm run dev`
6. Open http://localhost:3000/api/health

`npm run seed` deletes all data in the five collections, then adds the sample data again.

## Postman

Import `postman/BrutalEats.postman_collection.json`.
Add at least 5 requests of your own that get a 400 or 404 response.

## My answer

**Why does the order save the name and price again, and not only the menu item id?**

**English**

An order is a record of what the customer bought at that moment, like a receipt. The menu can change later: the restaurant can raise a price, rename a dish, or delete it. If the order saved only the menu item id, an old order would show the new price, or nothing at all if the item was deleted. For example, Sokha ordered Beef Lok Lak for $4.50. If the price changes to $5 tomorrow, Sokha's order must still show $4.50, so that the total stays correct.

**ភាសាខ្មែរ**

Order គឺជាកំណត់ត្រានៃអ្វីដែលអតិថិជនបានទិញនៅពេលនោះ ដូចជាបង្កាន់ដៃ។ Menu អាចប្តូរនៅពេលក្រោយ: ភោជនីយដ្ឋានអាចដំឡើងតម្លៃ ប្តូរឈ្មោះម្ហូប ឬលុបម្ហូបនោះចោល។ ប្រសិនបើ order រក្សាទុកតែ id របស់ menu item នោះ order ចាស់នឹងបង្ហាញតម្លៃថ្មី ឬមិនបង្ហាញអ្វីសោះ ប្រសិនបើម្ហូបនោះត្រូវបានលុប។ ឧទាហរណ៍ Sokha បានកុម្ម៉ង់ Beef Lok Lak ក្នុងតម្លៃ $4.50។ ប្រសិនបើតម្លៃប្តូរទៅ $5 នៅថ្ងៃស្អែក order របស់ Sokha នៅតែត្រូវបង្ហាញ $4.50 ដើម្បីឲ្យ total នៅតែត្រឹមត្រូវ។
