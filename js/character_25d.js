/**
 * MODULE 1: REFERENCE-GRADE REUSABLE HUMAN RIG (FIXED NECK/HEAD ANATOMY + TRUE FRONT PERSPECTIVE WALK)
 * - Neck is drawn UNDERNEATH the shirt collar & jacket lapels (ZERO rectangular box sticking out!)
 * - Sculpted masculine jawline (squared chin, gonial angles, sideburns connecting seamlessly into beard)
 * - Perspective-Aware Walk Cycle: When facing camera ('front'), strides forward toward the camera
 *   instead of scissoring sideways!
 * - Seamless 2-Segment Limbs + Anatomical 5-Finger Hands + Smooth Pose Cross-Fading.
 */
(function (global) {
  'use strict';

  const { createRNG, drawGraphiteBezier, drawGraphiteHatching, lerp, smoothstep } = global.SketchMath;

  const VIEW_LABELS = {
    'front': 'FRONT',
    'front-right': '3/4 FRONT-R',
    'front-left': '3/4 FRONT-L',
    'back-right': '3/4 BACK-R',
    'back-left': '3/4 BACK-L',
    'back': 'BACK'
  };

  const HumanArchetypes = {
    ref_guy: {
      name: 'Guy (Ref)',
      beard: true,
      stripedShirt: true,
      jacketGraphite: 0xe7e6de,
      jacketColor: 0x0f7a53,
      shirtGraphite: 0xf4f4f0,
      shirtColor: 0xf8f6f0,
      pantGraphite: 0xdad9d1,
      pantColor: 0x262e3d,
      hairGraphite: 0x5c5750,   // Rich dark graphite hair (not washed-out pale grey!)
      hairColor: 0x5a3b26,
      skinGraphite: 0xf4f4f0,
      skinColor: 0xf0c4a6,
      bootGraphite: 0xcac8c0,
      bootColor: 0x3b2c25
    },
    detective: {
      name: 'Detective',
      beard: false,
      stripedShirt: false,
      jacketGraphite: 0xebebe3,
      jacketColor: 0x6c8ba6,
      shirtGraphite: 0xf4f4f0,
      shirtColor: 0xf6f2e6,
      pantGraphite: 0xdfded6,
      pantColor: 0x454d5c,
      hairGraphite: 0x4e4b47,
      hairColor: 0x3d2e24,
      skinGraphite: 0xf4f4f0,
      skinColor: 0xefc6aa,
      bootGraphite: 0xcac8c0,
      bootColor: 0x4f3829
    },
    artist: {
      name: 'Artist',
      beard: true,
      stripedShirt: false,
      jacketGraphite: 0xeae8df,
      jacketColor: 0xc97b55,
      shirtGraphite: 0xf4f4f0,
      shirtColor: 0xf5ecd7,
      pantGraphite: 0xdcdbd3,
      pantColor: 0x3e4c59,
      hairGraphite: 0x45423e,
      hairColor: 0x2e2724,
      skinGraphite: 0xf4f4f0,
      skinColor: 0xe6b595,
      bootGraphite: 0xcac8c0,
      bootColor: 0x52392b
    },
    aunt: {
      name: 'Aunt (Elderly)',
      gender: 'female',
      hairStyle: 'silver_bob',
      beard: false,
      stripedShirt: false,
      jacketGraphite: 0xe6eaf0,
      jacketColor: 0x8eb8e5,   // Soft sky-blue blouse (ref_01.jpg)
      shirtGraphite: 0xf4f4f0,
      shirtColor: 0xf4f4f0,
      pantGraphite: 0xdfe2e6,
      pantColor: 0x4f9d5c,
      hairGraphite: 0xd2d6dc,
      hairColor: 0xd9dee5,     // Silver wavy bob
      skinGraphite: 0xf4f4f0,
      skinColor: 0xf0c7ad,
      bootGraphite: 0xcac8c0,
      bootColor: 0x524b47
    },
    aunt_young: {
      name: 'Aunt (Young)',
      gender: 'female',
      hairStyle: 'shoulder_brown',
      skirt: true,
      beard: false,
      stripedShirt: false,
      jacketGraphite: 0xebd8de,
      jacketColor: 0xd67c94,   // Dusty rose-pink blouse (ref_07.jpg)
      shirtGraphite: 0xf4f4f0,
      shirtColor: 0xd67c94,
      pantGraphite: 0xddd8e8,
      pantColor: 0xbcb3cf,     // Soft lavender A-line midi skirt (ref_07.jpg)
      hairGraphite: 0x785c48,
      hairColor: 0x7a5438,     // Warm shoulder-length brown hair
      skinGraphite: 0xf4f4f0,
      skinColor: 0xf0c5a8,
      bootGraphite: 0xcac8c0,
      bootColor: 0x6b4636
    },
    uncle: {
      name: 'Uncle (WWII)',
      gender: 'male',
      bald: true,
      beard: false,
      stripedShirt: false,
      jacketGraphite: 0xdcdbd4,
      jacketColor: 0x73747a,   // Classic 1940s grey suit jacket (ref_05.jpg)
      shirtGraphite: 0xf4f4f0,
      shirtColor: 0xf6f4ee,
      pantGraphite: 0xd2d1ca,
      pantColor: 0x52545a,
      hairGraphite: 0xf4f4f0,
      hairColor: 0xefc5a8,
      skinGraphite: 0xf4f4f0,
      skinColor: 0xefc5a8,
      bootGraphite: 0xcac8c0,
      bootColor: 0x353230
    },
    vendor: {
      name: 'London Vendor',
      gender: 'male',
      flatCap: true,
      beard: false,
      stripedShirt: false,
      jacketGraphite: 0xdad8d0,
      jacketColor: 0x85847e,   // Grey tweed London vendor jacket (ref_05.jpg)
      shirtGraphite: 0xf4f4f0,
      shirtColor: 0xf2efe6,
      pantGraphite: 0xd2d0c8,
      pantColor: 0x5d5c56,
      hairGraphite: 0x606064,
      hairColor: 0x55565a,     // Charcoal flat cap
      skinGraphite: 0xf4f4f0,
      skinColor: 0xe8bc9e,
      bootGraphite: 0xcac8c0,
      bootColor: 0x3a3532
    },
    expert: {
      name: 'Art Expert (Female)',
      gender: 'female',
      hairStyle: 'ponytail',
      apron: true,
      beard: false,
      stripedShirt: false,
      jacketGraphite: 0xcfd6da,
      jacketColor: 0x39585e,   // Dark teal turtleneck sleeves (ref_11.jpg)
      shirtGraphite: 0x454952,
      shirtColor: 0x22262e,    // Dark charcoal restoration apron
      pantGraphite: 0xd2d4da,
      pantColor: 0x2c323b,
      hairGraphite: 0x624839,
      hairColor: 0x66402c,     // Tied-back brown hair
      skinGraphite: 0xf4f4f0,
      skinColor: 0xf2cab0,
      bootGraphite: 0xcac8c0,
      bootColor: 0x322b28
    },
    principal: {
      name: 'Principal (Broad)',
      gender: 'male', build: 'broad_hero', beard: false, stripedShirt: false, glasses: true, mustache: true, tie: true,
      jacketGraphite: 0xcfdbe8, jacketColor: 0x6a9ad4,
      shirtGraphite: 0xe6e8ee, shirtColor: 0x7aa9e0,
      pantGraphite: 0xd4d6dc, pantColor: 0x8a8f98,
      hairGraphite: 0x826c58, hairColor: 0x7c6248,
      skinGraphite: 0xf4f4f0, skinColor: 0xebb198,
      bootGraphite: 0xcac8c0, bootColor: 0x2d2a28
    },
    student_boy: {
      name: 'Student (Boy)',
      gender: 'male', build: 'child', beard: false, stripedShirt: true,
      jacketGraphite: 0xe8d8c8, jacketColor: 0xe07a42,
      shirtGraphite: 0xf4f4f0, shirtColor: 0xf6e6c4,
      pantGraphite: 0xd0d4dc, pantColor: 0x3e5470,
      hairGraphite: 0x5c4a3c, hairColor: 0x4e3928,
      skinGraphite: 0xf4f4f0, skinColor: 0xf2c9ae,
      bootGraphite: 0xcac8c0, bootColor: 0x3c4048
    },
    student_girl: {
      name: 'Student (Girl)',
      gender: 'female', build: 'child', hairStyle: 'ponytail', skirt: true, beard: false, stripedShirt: false,
      jacketGraphite: 0xdcd4e8, jacketColor: 0x7d6bb8,
      shirtGraphite: 0xf4f4f0, shirtColor: 0xf4f4f0,
      pantGraphite: 0xd8d2e6, pantColor: 0x534a78,
      hairGraphite: 0x323038, hairColor: 0x26242c,
      skinGraphite: 0xf4f4f0, skinColor: 0xf0c7b0,
      bootGraphite: 0xcac8c0, bootColor: 0x3a3236
    },
    police_chief: {
      name: 'Officer (Stocky)',
      gender: 'male', build: 'stocky', flatCap: true, beard: false, stripedShirt: false, mustache: true,
      jacketGraphite: 0xc8ccd6, jacketColor: 0x24344d,
      shirtGraphite: 0xc8ccd6, shirtColor: 0x24344d,
      pantGraphite: 0xc0c4ce, pantColor: 0x1c2638,
      hairGraphite: 0x283650, hairColor: 0x1f2d47,
      skinGraphite: 0xf4f4f0, skinColor: 0xeeb098,
      bootGraphite: 0xbcbcc4, bootColor: 0x18181e
    },
    girlfriend: {
      name: 'Young Woman',
      gender: 'female', hairStyle: 'shoulder_brown', skirt: false, beard: false, stripedShirt: false,
      jacketGraphite: 0xebe6c8, jacketColor: 0xe0d268,
      shirtGraphite: 0xf4f4f0, shirtColor: 0xf4f4f0,
      pantGraphite: 0xd2d8e4, pantColor: 0x526b8c,
      hairGraphite: 0x9c563a, hairColor: 0xc45e38,
      skinGraphite: 0xf4f4f0, skinColor: 0xf4ccb2,
      bootGraphite: 0xcac8c0, bootColor: 0x4e3c32
    },
    shooter: {
      name: 'Alley Shooter',
      gender: 'male', flatCap: true, beard: false, stripedShirt: false,
      jacketGraphite: 0x9ea0a8, jacketColor: 0x2e3038,
      shirtGraphite: 0xc8c8cc, shirtColor: 0x3b3e47,
      pantGraphite: 0x8a8c94, pantColor: 0x1e2028,
      hairGraphite: 0x3a3b42, hairColor: 0x22232a,
      skinGraphite: 0xf0efea, skinColor: 0xe4b89c,
      bootGraphite: 0x767880, bootColor: 0x18181d
    },
    // --- Expanded 18-character cast & background roster (v8: eliminates duplicate/clone extras) ---
    gunman_plaid: {
      name: 'Teen Gunman (Plaid)',
      gender: 'male', hairStyle: 'shoulder_brown', beard: false, stripedShirt: false,
      jacketGraphite: 0xc2ce9c, jacketColor: 0x8eb84e,
      shirtGraphite: 0x42444a, shirtColor: 0x1f2228,
      pantGraphite: 0x8ea2ba, pantColor: 0x456891,
      hairGraphite: 0x24262c, hairColor: 0x181a20,
      skinGraphite: 0xf4f0ec, skinColor: 0xf2c8b0,
      bootGraphite: 0x8e867c, bootColor: 0x5c5248
    },
    dan_medals: {
      name: 'Principal (2 Medals)',
      gender: 'male', build: 'broad_hero', beard: false, stripedShirt: false, medals: 2, glasses: true, mustache: true, tie: true,
      jacketGraphite: 0xcfdbe8, jacketColor: 0x6a9ad4,
      shirtGraphite: 0xe6e8ee, shirtColor: 0x7aa9e0,
      pantGraphite: 0xd4d6dc, pantColor: 0x8a8f98,
      hairGraphite: 0x826c58, hairColor: 0x7c6248,
      skinGraphite: 0xf4f4f0, skinColor: 0xebb198,
      bootGraphite: 0xcac8c0, bootColor: 0x2d2a28
    },
    young_dan: {
      name: 'College Hero (Young)',
      gender: 'male', build: 'broad_hero', beard: false, stripedShirt: false,
      jacketGraphite: 0xf0f0ec, jacketColor: 0xf4f4f0,
      shirtGraphite: 0xf4f4f0, shirtColor: 0xf8f8f5,
      pantGraphite: 0xe6dc9c, pantColor: 0xd9c24e,
      hairGraphite: 0x745e4a, hairColor: 0x6b5038,
      skinGraphite: 0xf4f4f0, skinColor: 0xefb49b,
      bootGraphite: 0xd8c8b8, bootColor: 0xe5ad96
    },
    drowning_man: {
      name: 'Plaid Swimmer',
      gender: 'male', beard: false, stripedShirt: true,
      jacketGraphite: 0xc8745c, jacketColor: 0xc94f2c,
      shirtGraphite: 0xd88a70, shirtColor: 0x2c2422,
      pantGraphite: 0x8c8e96, pantColor: 0x3b404c,
      hairGraphite: 0x222024, hairColor: 0x18161a,
      skinGraphite: 0xf4f0ec, skinColor: 0xe8b29a,
      bootGraphite: 0xcac8c0, bootColor: 0x7a5c3c
    },
    beach_friend: {
      name: 'Blonde Student',
      gender: 'male', beard: false, stripedShirt: false,
      jacketGraphite: 0xf0f0ec, jacketColor: 0xebeae4,
      shirtGraphite: 0xf4f4f0, shirtColor: 0xf4f4f0,
      pantGraphite: 0xccd2dc, pantColor: 0x627a96,
      hairGraphite: 0xe6d27a, hairColor: 0xf0d24a,
      skinGraphite: 0xf4f4f0, skinColor: 0xf2c6aa,
      bootGraphite: 0xd0d0d4, bootColor: 0x3b4452
    },
    beach_girlfriend: {
      name: 'Redhead (Yellow Scarf)',
      gender: 'female', hairStyle: 'shoulder_brown', skirt: false, beard: false, stripedShirt: false,
      jacketGraphite: 0xece49e, jacketColor: 0xe6d455,
      shirtGraphite: 0xd8e6f0, shirtColor: 0x8ebde0,
      pantGraphite: 0xcfd6e2, pantColor: 0x5c7394,
      hairGraphite: 0xb85836, hairColor: 0xd45b2c,
      skinGraphite: 0xf4f4f0, skinColor: 0xf5ccb6,
      bootGraphite: 0xd8c4b4, bootColor: 0xe6b8a0
    },
    kid_striped: {
      name: 'Kid (Striped Shirt)',
      gender: 'male', build: 'child', beard: false, stripedShirt: true, glasses: true,
      jacketGraphite: 0xebd0b8, jacketColor: 0xe86c2c,
      shirtGraphite: 0xf4f4f0, shirtColor: 0xf8f4ec,
      pantGraphite: 0x8a9eb8, pantColor: 0x3b5882,
      hairGraphite: 0x42362c, hairColor: 0x34281e,
      skinGraphite: 0xf4f4f0, skinColor: 0xf4cab2,
      bootGraphite: 0xc8c8cc, bootColor: 0x3a404a
    },
    kid_spiky: {
      name: 'Kid (Yellow Hoodie)',
      gender: 'male', build: 'child', beard: false, stripedShirt: false,
      jacketGraphite: 0xf0e6a8, jacketColor: 0xf0cc3c,
      shirtGraphite: 0xf4f4f0, shirtColor: 0x5282c4,
      pantGraphite: 0xb8c4d4, pantColor: 0x486284,
      hairGraphite: 0xe4d482, hairColor: 0xebd04e,
      skinGraphite: 0xf4f4f0, skinColor: 0xf2cab2,
      bootGraphite: 0xd0d0d4, bootColor: 0x4a505a
    },
    kid_pigtails: {
      name: 'Kid (Denim Jacket)',
      gender: 'female', build: 'child', hairStyle: 'ponytail', skirt: true, beard: false, stripedShirt: false,
      jacketGraphite: 0x9aaad4, jacketColor: 0x4f64b5,
      shirtGraphite: 0xe87c5c, shirtColor: 0xd94836,
      pantGraphite: 0x7c8cb4, pantColor: 0x3b4c8c,
      hairGraphite: 0x24242c, hairColor: 0x1a1a22,
      skinGraphite: 0xf4f0ec, skinColor: 0xe8b8a4,
      bootGraphite: 0xbcbcc4, bootColor: 0x2e2e36
    },
    kid_redhead: {
      name: 'Kid (Green Sweater)',
      gender: 'male', build: 'child', beard: false, stripedShirt: false,
      jacketGraphite: 0x9ac4a4, jacketColor: 0x2e8252,
      shirtGraphite: 0xf4f4f0, shirtColor: 0xf4f4f0,
      pantGraphite: 0x8e96a2, pantColor: 0x424a58,
      hairGraphite: 0xb85c34, hairColor: 0xc95224,
      skinGraphite: 0xf4f4f0, skinColor: 0xf4ccb6,
      bootGraphite: 0xc4c4c8, bootColor: 0x3c342e
    },
    officer_young: {
      name: 'Patrol Officer',
      gender: 'male', flatCap: true, beard: false, stripedShirt: false,
      jacketGraphite: 0x8aa4c8, jacketColor: 0x3b6ca8,
      shirtGraphite: 0x9cb4d4, shirtColor: 0x4b7cb8,
      pantGraphite: 0x627086, pantColor: 0x223048,
      hairGraphite: 0x2a2624, hairColor: 0x1e1a18,
      skinGraphite: 0xd8a888, skinColor: 0xc98a64,
      bootGraphite: 0x484a50, bootColor: 0x181a20
    },
    mayor_presenter: {
      name: 'Mayor (Brown Suit)',
      gender: 'male', bald: true, beard: false, stripedShirt: false, tie: true,
      jacketGraphite: 0xc2b6a4, jacketColor: 0x8c7a62,
      shirtGraphite: 0xf4f4f0, shirtColor: 0xf4f0e6,
      pantGraphite: 0xb0a494, pantColor: 0x6e5e4a,
      hairGraphite: 0xf0c8b0, hairColor: 0xefb89e,
      skinGraphite: 0xf4f0ec, skinColor: 0xefb89e,
      bootGraphite: 0x8c847c, bootColor: 0x3a2e26
    },
    parent_tall: {
      name: 'Elder (Beard)',
      gender: 'male', build: 'broad_hero', beard: true, stripedShirt: false,
      jacketGraphite: 0xc4a882, jacketColor: 0x9c7244,
      shirtGraphite: 0xb4cce0, shirtColor: 0x5c8ab8,
      pantGraphite: 0x8a929e, pantColor: 0x3a4454,
      hairGraphite: 0xd8dce0, hairColor: 0xdce0e4,
      skinGraphite: 0xb88668, skinColor: 0x9a6244,
      bootGraphite: 0x7a726a, bootColor: 0x322822
    },
    parent_curly: {
      name: 'Woman (Floral Blazer)',
      gender: 'female', hairStyle: 'silver_bob', skirt: true, beard: false, stripedShirt: false,
      jacketGraphite: 0xe6e0c4, jacketColor: 0xd8cc8c,
      shirtGraphite: 0xf4f4f0, shirtColor: 0xf6f0dc,
      pantGraphite: 0x8c9eb4, pantColor: 0x445c7a,
      hairGraphite: 0xd88c82, hairColor: 0xd67c6e,
      skinGraphite: 0xf4f0ec, skinColor: 0xf0c2aa,
      bootGraphite: 0xb8b0a8, bootColor: 0x54443c
    },
    bystander_sweater: {
      name: 'Student (Purple Sweater)',
      gender: 'female', hairStyle: 'shoulder_brown', beard: false, stripedShirt: false,
      jacketGraphite: 0xd2b4dc, jacketColor: 0xa876c4,
      shirtGraphite: 0xf4f4f0, shirtColor: 0xf4f4f0,
      pantGraphite: 0x8c9eb8, pantColor: 0x3e5478,
      hairGraphite: 0x9c6e44, hairColor: 0xa66e38,
      skinGraphite: 0xf4f4f0, skinColor: 0xf2c8ae,
      bootGraphite: 0xbcbcc4, bootColor: 0x3e3a38
    },
    bystander_cap: {
      name: 'Student (Blue Cap)',
      gender: 'male', flatCap: true, beard: false, stripedShirt: false,
      jacketGraphite: 0x8cc2c4, jacketColor: 0x36969e,
      shirtGraphite: 0x98b4d8, shirtColor: 0x4672b8,
      pantGraphite: 0x8a929e, pantColor: 0x3a4250,
      hairGraphite: 0x3c62a8, hairColor: 0x2c56b0,
      skinGraphite: 0xe8bc9e, skinColor: 0xdca482,
      bootGraphite: 0xbcbcc4, bootColor: 0x2c2e34
    },
    doctor_coat: {
      name: 'Doctor (White Coat)',
      gender: 'female', hairStyle: 'ponytail', beard: false, stripedShirt: false,
      jacketGraphite: 0xf2f4f6, jacketColor: 0xf6f8fa,
      shirtGraphite: 0x9ec4d8, shirtColor: 0x4c94b8,
      pantGraphite: 0x8ca2b4, pantColor: 0x38546c,
      hairGraphite: 0x342c28, hairColor: 0x261e1a,
      skinGraphite: 0xf0c8ae, skinColor: 0xe6b494,
      bootGraphite: 0xd0d4d8, bootColor: 0x46525c
    },
    chef_apron: {
      name: 'Chef / Baker',
      gender: 'male', build: 'stocky', apron: true, beard: true, stripedShirt: false,
      jacketGraphite: 0xf2f2ee, jacketColor: 0xf6f4ee,
      shirtGraphite: 0xd8dce0, shirtColor: 0xe4e8ec,
      pantGraphite: 0x747880, pantColor: 0x2a2e36,
      hairGraphite: 0x4a3c32, hairColor: 0x3c2c22,
      skinGraphite: 0xf0c4a8, skinColor: 0xeab696,
      bootGraphite: 0x5c5c62, bootColor: 0x222226
    },
    pilot_uniform: {
      name: 'Airline Pilot', gender: 'male', beard: false, stripedShirt: false, tie: true,
      jacketGraphite: 0x4c5468, jacketColor: 0x1f2b42,
      shirtGraphite: 0xf0f0f4, shirtColor: 0xf6f6fa,
      pantGraphite: 0x444c5e, pantColor: 0x1c2436,
      hairGraphite: 0x4a423c, hairColor: 0x3a3430,
      skinGraphite: 0xefc8ac, skinColor: 0xecc5a6,
      bootGraphite: 0x3a3a42, bootColor: 0x1e1e26
    },
    flight_attendant: {
      name: 'Flight Attendant', gender: 'female', beard: false, stripedShirt: false, tie: true,
      jacketGraphite: 0x6c88ae, jacketColor: 0x2c5e9e,
      shirtGraphite: 0xf4f2ee, shirtColor: 0xf8f6f2,
      pantGraphite: 0x5c7496, pantColor: 0x234a7d,
      hairGraphite: 0x5c4232, hairColor: 0x4c3222,
      skinGraphite: 0xf4d2b8, skinColor: 0xf2ccb0,
      bootGraphite: 0x42424a, bootColor: 0x26262e
    },
    hiker_jacket: {
      name: 'Mountain Woodsman', gender: 'male', beard: false, mustache: true, stripedShirt: false,
      jacketGraphite: 0x728a6e, jacketColor: 0x3d5c3a,
      shirtGraphite: 0xd0887e, shirtColor: 0xc44636,
      pantGraphite: 0x6e6258, pantColor: 0x483b30,
      hairGraphite: 0x68503e, hairColor: 0x5c402c,
      skinGraphite: 0xe8bfa0, skinColor: 0xe4b796,
      bootGraphite: 0x4e4238, bootColor: 0x2d231c
    },
    diver_suit: {
      name: 'Deep-Sea Rescue Diver', gender: 'male', beard: false, stripedShirt: false, glasses: true,
      jacketGraphite: 0x424852, jacketColor: 0x262d38,
      shirtGraphite: 0xdcc45a, shirtColor: 0xe6b832,
      pantGraphite: 0x3a404a, pantColor: 0x222832,
      hairGraphite: 0x36363c, hairColor: 0x282830,
      skinGraphite: 0xe8c4a6, skinColor: 0xe2b898,
      bootGraphite: 0x2c3038, bootColor: 0x1c2026
    },
    reporter_mic: {
      name: 'TV Reporter', gender: 'female', beard: false, stripedShirt: false,
      jacketGraphite: 0xb67278, jacketColor: 0xa6383e,
      shirtGraphite: 0xf6f6f6, shirtColor: 0xffffff,
      pantGraphite: 0x545862, pantColor: 0x2c3038,
      hairGraphite: 0x865c40, hairColor: 0x7a4a2a,
      skinGraphite: 0xf2ceb2, skinColor: 0xf0c8a8,
      bootGraphite: 0x44444c, bootColor: 0x222228
    },
    animal_cat: {
      name: 'Tabby Cat', species: 'cat', gender: 'female',
      jacketGraphite: 0xd4a472, jacketColor: 0xdc944c,
      shirtGraphite: 0xf4eadc, shirtColor: 0xf8efe2,
      pantGraphite: 0xc28e5c, pantColor: 0xc87e3c,
      hairGraphite: 0x7c5432, hairColor: 0x7a4c28,
      skinGraphite: 0xf4b6b8, skinColor: 0xf2a4a8,
      bootGraphite: 0xeadcc8, bootColor: 0xf4e8d8
    },
    german_shepherd: {
      name: 'German Shepherd', species: 'german_shepherd', gender: 'male',
      jacketGraphite: 0xc8a06c, jacketColor: 0xd29c56,
      shirtGraphite: 0x3a3634, shirtColor: 0x262220,
      pantGraphite: 0xb8905c, pantColor: 0xc28c46,
      hairGraphite: 0x302c2a, hairColor: 0x1e1b1a,
      skinGraphite: 0x262220, skinColor: 0x1a1716,
      bootGraphite: 0xc8a472, bootColor: 0xd4a460
    },
    animal_german_shepherd: {
      name: 'German Shepherd', species: 'german_shepherd', gender: 'male',
      jacketGraphite: 0xc8a06c, jacketColor: 0xd29c56,
      shirtGraphite: 0x3a3634, shirtColor: 0x262220,
      pantGraphite: 0xb8905c, pantColor: 0xc28c46,
      hairGraphite: 0x302c2a, hairColor: 0x1e1b1a,
      skinGraphite: 0x262220, skinColor: 0x1a1716,
      bootGraphite: 0xc8a472, bootColor: 0xd4a460
    },
    animal_dog: {
      name: 'Golden Dog', species: 'dog', gender: 'male',
      jacketGraphite: 0xdeb87c, jacketColor: 0xe2ae5a,
      shirtGraphite: 0xf6eedc, shirtColor: 0xfaf2e2,
      pantGraphite: 0xc89e64, pantColor: 0xcf9844,
      hairGraphite: 0x8e6438, hairColor: 0x8c5a2c,
      skinGraphite: 0x362c28, skinColor: 0x26201e,
      bootGraphite: 0xeadac0, bootColor: 0xf2e2c6
    },
    animal_duck: {
      name: 'White Duck', species: 'duck', gender: 'male',
      jacketGraphite: 0xf2f0ea, jacketColor: 0xfaf8f2,
      shirtGraphite: 0xeae6dc, shirtColor: 0xf0ece0,
      pantGraphite: 0xe69c48, pantColor: 0xf08c2c,
      hairGraphite: 0x487a56, hairColor: 0x2f7444,
      skinGraphite: 0xe69c48, skinColor: 0xf08c2c,
      bootGraphite: 0xe69c48, bootColor: 0xf08c2c
    },
    animal_meerkat: {
      name: 'Desert Meerkat', species: 'meerkat', gender: 'male',
      jacketGraphite: 0xd4ba92, jacketColor: 0xd8b47e,
      shirtGraphite: 0xf2e6d0, shirtColor: 0xf6ebd6,
      pantGraphite: 0xbfa078, pantColor: 0xc29a64,
      hairGraphite: 0x46382c, hairColor: 0x3a2c22,
      skinGraphite: 0x3a2e26, skinColor: 0x2a201a,
      bootGraphite: 0x7c6248, bootColor: 0x6a5038
    },
    animal_fox: {
      name: 'Red Fox', species: 'fox', gender: 'male',
      jacketGraphite: 0xdc8248, jacketColor: 0xe06c2c,
      shirtGraphite: 0xf6f0e6, shirtColor: 0xfaf6ee,
      pantGraphite: 0x423a36, pantColor: 0x2c2624,
      hairGraphite: 0x382e28, hairColor: 0x28201c,
      skinGraphite: 0x282424, skinColor: 0x1e1a1a,
      bootGraphite: 0x383230, bootColor: 0x242020
    },
    animal_rabbit: {
      name: 'Cottontail Rabbit', species: 'rabbit', gender: 'female',
      jacketGraphite: 0xdad4cc, jacketColor: 0xdfd8ce,
      shirtGraphite: 0xf8f4ee, shirtColor: 0xfcfaf6,
      pantGraphite: 0xc8c0b6, pantColor: 0xcfc6bc,
      hairGraphite: 0xf2b8be, hairColor: 0xf4a8b0,
      skinGraphite: 0xf2a8b0, skinColor: 0xf0929c,
      bootGraphite: 0xece6de, bootColor: 0xf4efe8
    },
    old_sage: {
      name: 'Clever Old Man', gender: 'male', beard: true, stripedShirt: false,
      jacketGraphite: 0xe6d8b4, jacketColor: 0xe8d29c,
      shirtGraphite: 0xd8caa6, shirtColor: 0xd8c088,
      pantGraphite: 0x7a92b0, pantColor: 0x5c84b4,
      hairGraphite: 0xf0f0f2, hairColor: 0xf4f4f6,
      skinGraphite: 0xf2b4a8, skinColor: 0xee9e92,
      bootGraphite: 0x7c5c44, bootColor: 0x62442e
    },
    royal_king: {
      name: 'Royal King', gender: 'male', beard: false, mustache: true, stripedShirt: false,
      jacketGraphite: 0x8e6ea8, jacketColor: 0x7c4a9e,
      shirtGraphite: 0xf2d06b, shirtColor: 0xf0c246,
      pantGraphite: 0xc86284, pantColor: 0xd45882,
      hairGraphite: 0xf4f4f6, hairColor: 0xf8f6f0,
      skinGraphite: 0xf29eb0, skinColor: 0xee849e,
      bootGraphite: 0x5e3c2c, bootColor: 0x4a2a1c
    },
    royal_treasurer: {
      name: 'Royal Treasurer', gender: 'male', beard: false, mustache: true, stripedShirt: false,
      jacketGraphite: 0x529c76, jacketColor: 0x2a8c58,
      shirtGraphite: 0xf0cf58, shirtColor: 0xf0c83c,
      pantGraphite: 0x427c5e, pantColor: 0x1e6b42,
      hairGraphite: 0x3a6c54, hairColor: 0x1f6242,
      skinGraphite: 0xf0aa9e, skinColor: 0xec988e,
      bootGraphite: 0x3a322c, bootColor: 0x26201c
    },
    palace_guard: {
      name: 'Palace Guard', gender: 'male', beard: false, stripedShirt: false,
      jacketGraphite: 0x424662, jacketColor: 0x2a2e4a,
      shirtGraphite: 0x343852, shirtColor: 0x20243c,
      pantGraphite: 0x2e324a, pantColor: 0x1a1e34,
      hairGraphite: 0x363a56, hairColor: 0x242842,
      skinGraphite: 0x484c68, skinColor: 0x323652,
      bootGraphite: 0x242638, bootColor: 0x161828
    },
    commuter_coat: {
      name: 'Commuter (Trench Coat)',
      gender: 'male', beard: false, stripedShirt: false,
      jacketGraphite: 0xd8ccb4, jacketColor: 0xb89c6c,
      shirtGraphite: 0xecece8, shirtColor: 0xf2f0e8,
      pantGraphite: 0x7e828c, pantColor: 0x343842,
      hairGraphite: 0x463a30, hairColor: 0x362a20,
      skinGraphite: 0xf0c8ae, skinColor: 0xebb89a,
      bootGraphite: 0x6e5a4c, bootColor: 0x422e22
    }
  };

  function makePose(overrides) {
    const base = {
      hipX: 256, hipY: 565,
      torsoLean: 0,
      lHipX: 226, rHipX: 286,
      lKneeX: 222, lKneeY: 748, lFootX: 218, lFootY: 952,
      rKneeX: 290, rKneeY: 748, rFootX: 294, rFootY: 952,
      shLX: 182, shLY: 274, shRX: 330, shRY: 274,
      elLX: 152, elLY: 398, haLX: 148, haLY: 512,
      elRX: 360, elRY: 398, haRX: 364, haRY: 510,
      headOffX: 0, headOffY: 0,
      gripMode: 0,
      handProp: null
    };
    return Object.assign(base, overrides || {});
  }

  const HumanAnimations = {
    idle(t) {
      const b = Math.sin(t * 2.4) * 5;
      const sway = Math.sin(t * 1.2) * 4;
      return makePose({
        hipX: 256 + sway * 0.5, hipY: 564 + b * 0.4,
        shLX: 182 + sway, shLY: 274 + b, shRX: 330 + sway, shRY: 274 + b,
        elLX: 154 + sway, elLY: 398 + b * 0.8, haLX: 158 + sway, haLY: 510 + b * 0.6,
        elRX: 358 + sway, elRY: 398 + b * 0.8, haRX: 354 + sway, haRY: 508 + b * 0.6
      });
    },

    /**
     * Perspective-Aware Walk Cycle!
     * - When `isFrontWalk === true` (walking TOWARD camera): legs step forward/down in perspective
     *   under the hips with natural hip sway & vertical knee lift (NO awkward sideways scissoring!).
     * - When `isFrontWalk === false` (3/4 walk across frame): clean 3/4 diagonal stride!
     */
    walk(t, facing = 1, isFrontWalk = false) {
      const w = t * 6.4;
      const s = Math.sin(w);
      const c = Math.cos(w);
      const bob = -Math.cos(w * 2) * 10;
      const hipY = 562 + bob;

      if (isFrontWalk) {
        // TRUE FRONT PERSPECTIVE WALK (walking toward camera like Zelva's opening hallway!)
        const hipSway = s * 8;
        const lStep = Math.max(0, s);   // Left leg stepping forward toward camera
        const rStep = Math.max(0, -s);  // Right leg stepping forward toward camera

        const lFootX = 222 + hipSway * 0.4;
        const lFootY = 954 - lStep * 36 + rStep * 10;
        const lKneeX = 220 + hipSway * 0.5;
        const lKneeY = lerp(hipY, lFootY, 0.50) - lStep * 24;

        const rFootX = 290 + hipSway * 0.4;
        const rFootY = 954 - rStep * 36 + lStep * 10;
        const rKneeX = 292 + hipSway * 0.5;
        const rKneeY = lerp(hipY, rFootY, 0.50) - rStep * 24;

        const shY = 272 + bob * 0.85;
        // Arms swing forward/back (foreshortened vertical elbow lift, NOT sideways!)
        return makePose({
          hipX: 256 + hipSway, hipY, torsoLean: 0,
          lHipX: 226 + hipSway, rHipX: 286 + hipSway,
          lKneeX, lKneeY, lFootX, lFootY,
          rKneeX, rKneeY, rFootX, rFootY,
          shLX: 180 + hipSway * 0.7, shLY: shY + s * 4,
          shRX: 332 + hipSway * 0.7, shRY: shY - s * 4,
          elLX: 156 + hipSway * 0.5, elLY: shY + 122 - rStep * 22,
          haLX: 162 + hipSway * 0.4, haLY: shY + 230 - rStep * 48,
          elRX: 356 + hipSway * 0.5, elRY: shY + 122 - lStep * 22,
          haRX: 350 + hipSway * 0.4, haRY: shY + 230 - lStep * 48
        });
      }

      // 3/4 Diagonal Stride Walk
      const lean = 0.08 * facing;
      const shShift = lean * 110;
      const lLift = Math.max(0, c);
      const lFootX = 242 + s * 54;
      const lFootY = 952 - lLift * 32;
      const lKneeX = lerp(226, lFootX, 0.52) + 16 * facing + lLift * 20 * facing;
      const lKneeY = lerp(hipY, lFootY, 0.49) - lLift * 20;

      const rLift = Math.max(0, -c);
      const rFootX = 270 - s * 54;
      const rFootY = 952 - rLift * 32;
      const rKneeX = lerp(286, rFootX, 0.52) + 16 * facing + rLift * 20 * facing;
      const rKneeY = lerp(hipY, rFootY, 0.49) - rLift * 20;

      const shLX = 184 + shShift;
      const shRX = 328 + shShift;
      const shY = 272 + bob * 0.8;

      const elLX = shLX - 14 - s * 28;
      const elLY = shY + 118;
      const haLX = elLX - 4 - s * 40 + Math.max(0, -s) * 12 * facing;
      const haLY = elLY + 106 - Math.max(0, -s) * 22;

      const elRX = shRX + 14 + s * 28;
      const elRY = shY + 118;
      const haRX = elRX + 4 + s * 40 + Math.max(0, s) * 12 * facing;
      const haRY = elRY + 106 - Math.max(0, s) * 22;

      return makePose({
        hipX: 256, hipY, torsoLean: lean,
        lHipX: 228, rHipX: 284,
        lKneeX, lKneeY, lFootX, lFootY,
        rKneeX, rKneeY, rFootX, rFootY,
        shLX, shLY: shY, shRX, shRY: shY,
        elLX, elLY, haLX, haLY,
        elRX, elRY, haRX, haRY
      });
    },

    // Walking while gripping the painting firmly with BOTH hands (Scene 4 doorway exit!)
    walk_hold(t, facing = 1, isFrontWalk = false) {
      const base = HumanAnimations.walk(t, facing, isFrontWalk);
      const bob = Math.sin(t * 12.8) * 5;
      base.shLY -= 4; base.shRY -= 4;
      base.elLX = base.shLX - 26; base.elLY = base.shLY + 92 + bob * 0.4;
      base.haLX = base.hipX - 72; base.haLY = base.shLY + 42 + bob * 0.3;
      base.elRX = base.shRX + 26; base.elRY = base.shRY + 92 + bob * 0.4;
      base.haRX = base.hipX + 72; base.haLY = base.shLY + 42 + bob * 0.3;
      base.haRY = base.shRY + 42 + bob * 0.3;
      base.gripMode = 1;
      return base;
    },

    // Raising both arms up to hang a painting on the wall (Childhood flashback ref_07.jpg!)
    hang_painting(t) {
      const sway = Math.sin(t * 2.2) * 3;
      return makePose({
        hipX: 256, hipY: 564,
        shLX: 198, shLY: 274, shRX: 314, shRY: 274,
        elLX: 162, elLY: 205 + sway, haLX: 184, haLY: 122 + sway,
        elRX: 350, elRY: 205 - sway, haRX: 328, haRY: 122 - sway,
        headOffY: -6,
        gripMode: 1
      });
    },

    // Art Expert leaning forward actively sweeping a magnifying glass HELD IN HER HAND (ZERO floating props!)
    inspect_magnifier(t) {
      const sw = Math.sin(t * 2.8);
      const bob = Math.cos(t * 2.8) * 6;
      return makePose({
        hipX: 256, hipY: 572, torsoLean: -0.14,
        shLX: 194, shLY: 292 + bob * 0.3, shRX: 318, shRY: 292 + bob * 0.3,
        elLX: 148, elLY: 392, haLX: 158 + sw * 28, haLY: 454 + bob,
        elRX: 356, elRY: 406, haRX: 336, haRY: 486,
        headOffX: -12 + sw * 8, headOffY: 20,
        gripMode: 1,
        handProp: 'magnifier'
      });
    },

    // London Street Vendor holding out 3 gold coins IN HIS OPEN PALM while gesturing & nodding!
    trade_coins(t) {
      const nod = Math.sin(t * 3.4) * 7;
      const offer = Math.sin(t * 2.4) * 10;
      return makePose({
        hipX: 256, hipY: 564, torsoLean: 0.05,
        shLX: 184, shLY: 276, shRX: 328, shRY: 276,
        elLX: 162, elLY: 386, haLX: 214 + offer, haLY: 416 - offer * 0.3,
        elRX: 348, elRY: 382, haRX: 302 + offer * 0.5, haRY: 422,
        headOffX: 6, headOffY: nod,
        gripMode: 0,
        handProp: 'coins'
      });
    },

    // Uncle actively holding up & admiring the painting by its OUTER FRAME EDGES (hands wide, zero phasing!)
    admire_painting(t) {
      const sway = Math.sin(t * 2.2) * 8;
      const lift = Math.sin(t * 1.8) * 10;
      return makePose({
        hipX: 256 + sway * 0.4, hipY: 564, torsoLean: 0.04,
        shLX: 182 + sway * 0.5, shLY: 274, shRX: 330 + sway * 0.5, shRY: 274,
        elLX: 132 + sway, elLY: 368 + lift * 0.5, haLX: 146 + sway, haLY: 302 + lift,
        elRX: 380 + sway, elRY: 368 + lift * 0.5, haRX: 366 + sway, haRY: 302 + lift,
        headOffX: sway * 0.6, headOffY: -4 + lift * 0.25,
        gripMode: 1
      });
    },

    hands_up(t) {
      const b = Math.sin(t * 2.4) * 5;
      return makePose({
        hipX: 256, hipY: 564 + b * 0.3,
        shLX: 182, shLY: 274 + b, shRX: 330, shRY: 274 + b,
        elLX: 146, elLY: 354 + b, haLX: 160, haLY: 258 + b * 0.6,
        elRX: 366, elRY: 354 + b, haRX: 352, haRY: 258 + b * 0.6
      });
    },
    sit_chair(t) {
      const g = Math.sin(t * 3.0) * 12;
      return makePose({
        hipX: 256, hipY: 635, torsoLean: 0.06,
        lHipX: 226, rHipX: 286,
        lKneeX: 212, lKneeY: 740, lFootX: 214, lFootY: 942,
        rKneeX: 300, rKneeY: 740, rFootX: 298, rFootY: 942,
        shLX: 184, shLY: 344, shRX: 328, shRY: 344,
        elLX: 156, elLY: 460, haLX: 196, haLY: 515 + g,
        elRX: 356, elRY: 460, haRX: 316, haRY: 515 - g, headOffY: 6
      });
    },
    kneel_hostage(t) {
      const sh = Math.sin(t * 6.0) * 3;
      return makePose({
        hipX: 256 + sh, hipY: 745, torsoLean: 0.08,
        lHipX: 230, rHipX: 282,
        lKneeX: 216, lKneeY: 928, lFootX: 186, lFootY: 950,
        rKneeX: 296, rKneeY: 928, rFootX: 326, rFootY: 950,
        shLX: 192 + sh, shLY: 468, shRX: 320 + sh, shRY: 468,
        elLX: 174, elLY: 562, haLX: 226, haLY: 512,
        elRX: 338, elRY: 562, haRX: 286, haRY: 512, headOffY: 16
      });
    },
    swim(t) {
      // Head & shoulders cleanly above water line, alternating freestyle arm strokes (never decapitated!)
      const cyc = t * Math.PI * 2;
      const bob = Math.sin(cyc * 2) * 14;
      const stL = Math.sin(cyc) * 68;
      const stR = -Math.sin(cyc) * 68;
      return makePose({
        hipX: 256, hipY: 740 + bob, torsoLean: 0.14,
        lKneeX: 214, lKneeY: 850 + bob, lFootX: 204, lFootY: 960,
        rKneeX: 298, rKneeY: 850 + bob, rFootX: 308, rFootY: 960,
        shLX: 186, shLY: 460 + bob, shRX: 326, shRY: 460 + bob,
        elLX: 112, elLY: 430 + bob - stL * 0.5, haLX: 76, haLY: 380 + bob - stL,
        elRX: 400, elRY: 430 + bob - stR * 0.5, haRX: 436, haRY: 380 + bob - stR,
        headOffX: Math.sin(cyc) * 8, headOffY: 16 + bob * 0.4,
        gripMode: 0
      });
    },

    // Seated naturally inside a boat, leaning with the waves
    sit_boat(t) {
      const sway = Math.sin(t * 2.2) * 8;
      return makePose({
        hipX: 256 + sway * 0.4, hipY: 678, torsoLean: 0.04,
        lKneeX: 204, lKneeY: 780, lFootX: 198, lFootY: 948,
        rKneeX: 308, rKneeY: 780, rFootX: 314, rFootY: 948,
        shLX: 186 + sway * 0.3, shLY: 384, shRX: 326 + sway * 0.3, shRY: 384,
        elLX: 142, elLY: 500, haLX: 178, haLY: 552,
        elRX: 370, elRY: 500, haRX: 334, haRY: 552,
        headOffX: sway * 0.5, headOffY: 16,
        gripMode: 0
      });
    },

    // Seated rowing a boat with both arms pulling oars rhythmically
    row_boat(t) {
      const pull = Math.sin(t * 3.4);
      return makePose({
        hipX: 256, hipY: 678, torsoLean: 0.12 - pull * 0.18,
        lKneeX: 204, lKneeY: 780, lFootX: 198, lFootY: 948,
        rKneeX: 308, rKneeY: 780, rFootX: 314, rFootY: 948,
        shLX: 186, shLY: 384, shRX: 326, shRY: 384,
        elLX: 132, elLY: 492 - pull * 18, haLX: 178 + pull * 22, haLY: 498 - pull * 24,
        elRX: 380, elRY: 492 - pull * 18, haRX: 334 - pull * 22, haRY: 498 - pull * 24,
        headOffX: 0, headOffY: 14 - pull * 6,
        gripMode: 1
      });
    },
    pull_rope(t) {
      const heave = Math.sin(t * 4.6) * 24;
      return makePose({
        hipX: 256 - heave * 0.3, hipY: 582, torsoLean: -0.18,
        lHipX: 226, rHipX: 286,
        lKneeX: 212, lKneeY: 752, lFootX: 196, lFootY: 952,
        rKneeX: 306, rKneeY: 758, rFootX: 332, rFootY: 952,
        shLX: 176 - heave * 0.5, shLY: 292, shRX: 322 - heave * 0.5, shRY: 292,
        elLX: 196 - heave * 0.4, elLY: 406, haLX: 286 - heave * 0.6, haLY: 410,
        elRX: 336 - heave * 0.4, elRY: 406, haRX: 342 - heave * 0.6, haRY: 404, gripMode: 1
      });
    },
    cheer(t) {
      const w = Math.sin(t * 7.5) * 18;
      return makePose({
        hipX: 256, hipY: 560 - Math.abs(w) * 0.35,
        shLX: 184, shLY: 272, shRX: 328, shRY: 272,
        elLX: 152, elLY: 186 + w * 0.5, haLX: 168 + w * 0.6, haLY: 96 + w,
        elRX: 360, elRY: 186 - w * 0.5, haRX: 344 - w * 0.6, haRY: 96 - w
      });
    },
    hold_prop(t) {
      const b = Math.sin(t * 2.5) * 4;
      return makePose({
        hipX: 256, hipY: 564 + b * 0.3,
        shLX: 182, shLY: 274 + b, shRX: 330, shRY: 274 + b,
        elLX: 156, elLY: 382 + b, haLX: 218, haLY: 374 + b,
        elRX: 356, elRY: 382 + b, haRX: 294, haRY: 374 + b, gripMode: 1
      });
    },
    hold_watch(t) {
      const sway = Math.sin(t * 2.8) * 6;
      const lift = Math.sin(t * 3.2) * 5;
      return makePose({
        hipX: 256, hipY: 566, torsoLean: -0.05,
        shLX: 182, shLY: 276, shRX: 330, shRY: 276,
        elLX: 146, elLY: 386, haLX: 210 + sway, haLY: 358 + lift,
        elRX: 368, elRY: 392, haRX: 312, haRY: 428,
        headOffX: 4, headOffY: 6,
        gripMode: 1,
        handProp: 'pocket_watch'
      });
    },
    stagger_chest(t) {
      const jolt = Math.sin(t * 7.5) * 4;
      return makePose({
        hipX: 256 + jolt * 0.3, hipY: 586, torsoLean: -0.06,
        lKneeX: 214, lKneeY: 756, lFootX: 196, lFootY: 952,
        rKneeX: 298, rKneeY: 756, rFootX: 320, rFootY: 952,
        shLX: 184, shLY: 290, shRX: 328, shRY: 290,
        elLX: 156, elLY: 388, haLX: 244, haLY: 356 + jolt * 0.4,
        elRX: 374, elRY: 374, haRX: 392, haRY: 318 - jolt * 0.5,
        headOffX: 0, headOffY: 2,
        gripMode: 1
      });
    },
    tuck_watch(t, facing = 1, isFrontWalk = false, bp = 0.5) {
      const u = Math.max(0, Math.min(1, bp));
      if (u < 0.35) {
        const s = smoothstep(0, 0.35, u);
        return makePose({
          hipX: 256, hipY: 566, torsoLean: 0.02,
          shLX: 182, shLY: 274, shRX: 330, shRY: 274,
          elLX: 146, elLY: 386, haLX: lerp(196, 218, s), haLY: lerp(388, 358, s),
          elRX: 358, elRY: 396, haRX: 328, haRY: 465,
          gripMode: 1,
          handProp: 'pocket_watch'
        });
      } else if (u < 0.85) {
        const s = smoothstep(0.35, 0.85, u);
        return makePose({
          hipX: 256, hipY: 566, torsoLean: 0.03,
          shLX: 182, shLY: 274, shRX: 330, shRY: 274,
          elLX: lerp(146, 178, s), elLY: lerp(386, 405, s),
          haLX: lerp(218, 288, s), haLY: lerp(358, 368, s),
          elRX: 358, elRY: 396, haRX: 328, haRY: 465,
          gripMode: 1,
          handProp: u < 0.72 ? 'pocket_watch' : null
        });
      }
      const s = smoothstep(0.85, 1.0, u);
      return makePose({
        hipX: 256, hipY: 566, torsoLean: 0.02,
        shLX: 182, shLY: 274, shRX: 330, shRY: 274,
        elLX: lerp(178, 158, s), elLY: lerp(405, 398, s),
        haLX: lerp(288, 170, s), haLY: lerp(368, 495, s),
        elRX: 358, elRY: 396, haRX: 344, haRY: 495,
        gripMode: 0
      });
    },
    pull_watch(t, facing = 1, isFrontWalk = false, bp = 0.5) {
      const u = Math.max(0, Math.min(1, bp));
      if (u < 0.36) {
        const s = smoothstep(0, 0.36, u);
        return makePose({
          hipX: 256, hipY: 720, torsoLean: 0.08,
          lHipX: 228, rHipX: 284,
          lKneeX: 222, lKneeY: 880, lFootX: 204, lFootY: 952,
          rKneeX: 300, rKneeY: 850, rFootX: 312, rFootY: 952,
          shLX: 186, shLY: 438, shRX: 326, shRY: 438,
          elLX: lerp(156, 178, s), elLY: lerp(540, 562, s),
          haLX: lerp(236, 288, s), haLY: lerp(522, 526, s),
          elRX: 362, elRY: 552, haRX: 332, haRY: 610,
          headOffX: 0, headOffY: 12,
          gripMode: 1,
          handProp: null
        });
      }
      const s = smoothstep(0.36, 0.88, u);
      return makePose({
        hipX: 256, hipY: lerp(720, 680, s), torsoLean: 0.04,
        lHipX: 228, rHipX: 284,
        lKneeX: 222, lKneeY: lerp(880, 840, s), lFootX: 204, lFootY: 952,
        rKneeX: 300, rKneeY: lerp(850, 820, s), rFootX: 312, rFootY: 952,
        shLX: 186, shLY: lerp(438, 398, s), shRX: 326, shRY: lerp(438, 398, s),
        elLX: lerp(178, 146, s), elLY: lerp(562, 502, s),
        haLX: lerp(288, 206, s), haLY: lerp(526, 468, s),
        elRX: 362, elRY: lerp(552, 514, s), haRX: 332, haRY: lerp(610, 570, s),
        headOffX: 0, headOffY: lerp(12, 4, s),
        gripMode: 1,
        handProp: 'pocket_watch_smoking'
      });
    },
    kneel_impact(t, facing = 1, isFrontWalk = false, bp = 0.5) {
      const u = Math.max(0, Math.min(1, bp));
      const drop = smoothstep(0.28, 0.72, u);
      const jolt = Math.sin(u * Math.PI * 3) * (1 - drop) * 6;
      return makePose({
        hipX: 256 - drop * 6, hipY: lerp(566, 720, drop), torsoLean: 0.06,
        lHipX: 228, rHipX: 284,
        lKneeX: 220, lKneeY: lerp(748, 880, drop), lFootX: 204, lFootY: 952,
        rKneeX: 298, rKneeY: lerp(748, 850, drop), rFootX: 312, rFootY: 952,
        shLX: 184 + jolt, shLY: lerp(276, 438, drop), shRX: 328 + jolt, shRY: lerp(276, 438, drop),
        elLX: 158, elLY: lerp(388, 540, drop), haLX: 268, haLY: lerp(368, 522, drop),
        elRX: 368, elRY: lerp(394, 552, drop), haRX: 338, haRY: lerp(460, 610, drop),
        headOffX: 0, headOffY: lerp(0, 12, drop),
        gripMode: 1
      });
    },
    aim_pistol(t, facing = 1, isFrontWalk = false, bp = 0.5) {
      const kick = (bp > 0.42 && bp < 0.62) ? Math.sin(((bp - 0.42) / 0.2) * Math.PI) * 14 : 0;
      return makePose({
        hipX: 250, hipY: 576, torsoLean: 0.10,
        lKneeX: 206, lKneeY: 752, lFootX: 186, lFootY: 952,
        rKneeX: 304, rKneeY: 752, rFootX: 326, rFootY: 952,
        shLX: 186, shLY: 284, shRX: 326, shRY: 284,
        elLX: 268 - kick * 0.4, elLY: 328 - kick * 0.5,
        haLX: 386 - kick, haLY: 316 - kick * 0.8,
        elRX: 356, elRY: 352, haRX: 372 - kick, haRY: 328 - kick * 0.8,
        headOffX: 6, headOffY: 4,
        gripMode: 1,
        handProp: 'pistol'
      });
    },
    aim_rifle(t, facing = 1, isFrontWalk = false, bp = 0.5) {
      const kick = (bp > 0.42 && bp < 0.62) ? Math.sin(((bp - 0.42) / 0.2) * Math.PI) * 18 : 0;
      return makePose({
        hipX: 248, hipY: 582, torsoLean: 0.14,
        lKneeX: 202, lKneeY: 752, lFootX: 180, lFootY: 952,
        rKneeX: 306, rKneeY: 752, rFootX: 332, rFootY: 952,
        shLX: 186, shLY: 288, shRX: 328, shRY: 284,
        elLX: 310 - kick * 0.4, elLY: 350,
        haLX: 416 - kick, haLY: 312 - kick * 0.6,
        elRX: 344 - kick * 0.3, elRY: 360,
        haRX: 332 - kick * 0.5, haRY: 318 - kick * 0.4,
        headOffX: 10, headOffY: 8,
        gripMode: 1,
        handProp: 'rifle'
      });
    },
    run(t, facing = 1, isFrontWalk = false) {
      const w = t * 11.2;
      const s = Math.sin(w);
      const c = Math.cos(w);
      const hipY = 548 - Math.abs(s) * 24;
      const stride = isFrontWalk ? 18 : 92;
      const lLift = Math.max(0, c);
      const rLift = Math.max(0, -c);

      const lFootX = (isFrontWalk ? 224 : 242) + s * stride;
      const lFootY = 935 - lLift * 84;
      const lKneeX = lerp(228, lFootX, 0.56) + (isFrontWalk ? 0 : 32 * facing);
      const lKneeY = lerp(hipY, lFootY, 0.45) - lLift * 46;

      const rFootX = (isFrontWalk ? 288 : 270) - s * stride;
      const rFootY = 935 - rLift * 84;
      const rKneeX = lerp(284, rFootX, 0.56) + (isFrontWalk ? 0 : 32 * facing);
      const rKneeY = lerp(hipY, rFootY, 0.45) - rLift * 46;

      const lean = isFrontWalk ? 0.04 : 0.22 * facing;
      const shShift = lean * 120;
      const shLX = 188 + shShift, shRX = 324 + shShift;
      const shY = 278 + (hipY - 560) * 0.9;

      return makePose({
        hipX: 256, hipY, torsoLean: lean,
        lHipX: 230, rHipX: 282,
        lKneeX, lKneeY, lFootX, lFootY,
        rKneeX, rKneeY, rFootX, rFootY,
        shLX, shLY: shY, shRX, shRY: shY,
        elLX: shLX - 18 - s * (isFrontWalk ? 12 : 50), elLY: shY + 104,
        haLX: shLX + (isFrontWalk ? -8 : 24 * facing - s * 60), haLY: shY + 142 - Math.max(0, -s) * 48,
        elRX: shRX + 14 + s * (isFrontWalk ? 12 : 50), elRY: shY + 104,
        haRX: shRX + (isFrontWalk ? 8 : 24 * facing + s * 60), haRY: shY + 142 - Math.max(0, s) * 48
      });
    },

    jump(t) {
      const p = (t * 0.95) % 1.0;
      let yOff = 0, kneeBend = 0, armRaise = 0;
      if (p < 0.22) {
        const k = smoothstep(0, 0.22, p);
        yOff = k * 72; kneeBend = k * 65; armRaise = -k * 35;
      } else if (p < 0.78) {
        const a = (p - 0.22) / 0.56;
        const arc = Math.sin(a * Math.PI);
        yOff = -arc * 165; kneeBend = arc * 48; armRaise = arc * 150;
      } else {
        const l = (p - 0.78) / 0.22;
        const sq = Math.sin(l * Math.PI);
        yOff = sq * 54; kneeBend = sq * 52; armRaise = -sq * 20;
      }
      const hipY = 562 + yOff;
      const footY = Math.min(952, 952 + yOff + (yOff < 0 ? kneeBend * 0.55 : 0));
      const shY = 274 + yOff;
      return makePose({
        hipX: 256, hipY, torsoLean: 0.05,
        lKneeX: 214 + kneeBend * 0.4, lKneeY: lerp(hipY, footY, 0.48) - kneeBend * 0.35, lFootX: 214, lFootY: footY,
        rKneeX: 298 + kneeBend * 0.4, rKneeY: lerp(hipY, footY, 0.48) - kneeBend * 0.35, rFootX: 298, rFootY: footY,
        shLX: 184, shLY: shY, shRX: 328, shRY: shY,
        elLX: 144, elLY: shY + 95 - armRaise * 0.55, haLX: 132, haLY: shY + 195 - armRaise * 1.15,
        elRX: 368, elRY: shY + 95 - armRaise * 0.55, haRX: 380, haRY: shY + 195 - armRaise * 1.15
      });
    },

    crouch_reach(t) {
      const pull = Math.sin(t * 3.6) * 14;
      return makePose({
        hipX: 214, hipY: 748, torsoLean: 0.48,
        lHipX: 196, rHipX: 242,
        lKneeX: 282, lKneeY: 762, lFootX: 268, lFootY: 952,
        rKneeX: 238, rKneeY: 896, rFootX: 158, rFootY: 944,
        shLX: 256, shLY: 492, shRX: 334, shRY: 506,
        elLX: 246, elLY: 616, haLX: 284, haLY: 742,
        elRX: 386 + pull * 0.4, elRY: 648, haRX: 448 + pull, haRY: 792,
        headOffX: 16, headOffY: 22,
        gripMode: 1
      });
    },

    reach_door(t) {
      const settle = Math.sin(t * 3.0) * 3;
      const reach = 1 - Math.exp(-Math.max(0, t) * 4.5);
      return makePose({
        hipX: 256, hipY: 566, torsoLean: 0.07,
        shLX: 184, shLY: 278, shRX: 330, shRY: 278,
        elLX: 156, elLY: 414, haLX: 190, haLY: 462,
        elRX: 394 + settle, elRY: 332 - reach * 34, haRX: 462 + settle, haRY: 302 - reach * 42,
        headOffX: 2, headOffY: -3 + settle * 0.25,
        gripMode: 0
      });
    },

    hold_painting(t) {
      const b = Math.sin(t * 2.5) * 4;
      return makePose({
        hipX: 256, hipY: 562 + b * 0.3, torsoLean: -0.02,
        lKneeX: 216, lKneeY: 748, lFootX: 204, lFootY: 952,
        rKneeX: 298, rKneeY: 748, rFootX: 308, rFootY: 952,
        shLX: 180, shLY: 274 + b * 0.4, shRX: 332, shRY: 274 + b * 0.4,
        elLX: 108, elLY: 382 + b, haLX: 112, haLY: 338 + b,
        elRX: 404, elRY: 382 + b, haRX: 400, haRY: 338 + b,
        gripMode: 1
      });
    },

    point_desk(t) {
      const p = Math.sin(t * 2.8) * 6;
      return makePose({
        hipX: 256, hipY: 580, torsoLean: 0.14,
        shLX: 192, shLY: 294, shRX: 336, shRY: 292,
        elLX: 162, elLY: 416, haLX: 170, haLY: 510,
        elRX: 396, elRY: 312 + p, haRX: 462, haRY: 298 + p,
        gripMode: 0
      });
    },

    inspect_table(t) {
      const sweep = Math.sin(t * 2.4) * 24;
      return makePose({
        hipX: 256, hipY: 576, torsoLean: 0.22,
        shLX: 192, shLY: 306, shRX: 336, shRY: 306,
        elLX: 158, elLY: 418, haLX: 196, haLY: 486,
        elRX: 376, elRY: 406, haRX: 334 + sweep, haRY: 468,
        headOffX: 8, headOffY: 16,
        gripMode: 1
      });
    },

    // Zelva-style expressive talking/pleading: open palms gesturing in rhythm, empathetic head tilt & chest breath
    talk_plead(t) {
      const g = Math.sin(t * 3.8) * 16;
      const b = Math.sin(t * 2.1) * 5;
      const sway = Math.sin(t * 1.6) * 6;
      return makePose({
        hipX: 256 + sway * 0.4, hipY: 580 + b * 0.4, torsoLean: 0.08 + Math.sin(t * 2.1) * 0.03,
        shLX: 184 + sway * 0.3, shLY: 282 + b * 0.5, shRX: 328 + sway * 0.3, shRY: 282 + b * 0.5,
        elLX: 122, elLY: 392 + g * 0.5, haLX: 148 + g * 0.4, haLY: 368 - g * 0.6,
        elRX: 390, elRY: 392 - g * 0.5, haRX: 364 - g * 0.4, haRY: 368 + g * 0.6,
        headOffX: sway * 0.6, headOffY: 4 + Math.sin(t * 3.2) * 4,
        gripMode: 0
      });
    },

    // Shouting / calling out (one hand cupped near mouth, other arm gesturing outward, leaning forward)
    shout_call(t) {
      const pulse = Math.sin(t * 6.5) * 8;
      return makePose({
        hipX: 258, hipY: 576, torsoLean: 0.16 + Math.sin(t * 3.2) * 0.03,
        shLX: 186, shLY: 278, shRX: 332, shRY: 274,
        elLX: 136, elLY: 344 + pulse * 0.4, haLX: 212, haLY: 248 + pulse * 0.3,
        elRX: 396, elRY: 338 - pulse * 0.6, haRX: 454, haRY: 296 - pulse * 0.8,
        headOffX: 6, headOffY: -4 + Math.sin(t * 6.5) * 3,
        gripMode: 0
      });
    },

    // Rhythmic digging / burying / packing dirt down on the ground
    dig_bury(t) {
      const dig = Math.sin(t * 4.4);
      const dip = dig * 26;
      return makePose({
        hipX: 256, hipY: 662 + dig * 10, torsoLean: 0.36 + dig * 0.06,
        lKneeX: 204, lKneeY: 790, lFootX: 200, lFootY: 952,
        rKneeX: 308, rKneeY: 790, rFootX: 312, rFootY: 952,
        shLX: 194, shLY: 378 + dig * 8, shRX: 326, shRY: 378 + dig * 8,
        elLX: 164, elLY: 496 + dip * 0.5, haLX: 210 + dig * 14, haLY: 586 + dip,
        elRX: 356, elRY: 496 - dip * 0.4, haRX: 302 - dig * 14, haRY: 586 - dip * 0.7,
        headOffX: 4, headOffY: 26 + dig * 5,
        gripMode: 0
      });
    },

    // Animated explaining / pointing with living head nod & secondary arm motion
    point_explain(t) {
      const p = Math.sin(t * 3.6) * 14;
      const b = Math.sin(t * 2.0) * 5;
      return makePose({
        hipX: 256, hipY: 578 + b * 0.4, torsoLean: 0.09,
        shLX: 186, shLY: 282 + b * 0.4, shRX: 330, shRY: 280 + b * 0.4,
        elLX: 138, elLY: 396 - p * 0.4, haLX: 162, haLY: 360 - p * 0.5,
        elRX: 396, elRY: 308 + p * 0.5, haRX: 468, haRY: 282 + p * 0.7,
        headOffX: Math.sin(t * 2.4) * 5, headOffY: Math.sin(t * 4.2) * 3,
        gripMode: 0
      });
    },

    // Expressive piano playing: seated/leaning rhythmic hands on keys + head bob
    play_piano(t) {
      const l = Math.sin(t * 5.2) * 18, r = Math.cos(t * 4.6) * 18;
      return makePose({
        hipX: 256, hipY: 626, torsoLean: 0.14 + Math.sin(t * 2.2) * 0.04,
        lKneeX: 212, lKneeY: 752, lFootX: 210, lFootY: 948,
        rKneeX: 300, rKneeY: 752, rFootX: 302, rFootY: 948,
        shLX: 188, shLY: 334, shRX: 328, shRY: 334,
        elLX: 146, elLY: 444 + l * 0.25, haLX: 196 + l * 0.5, haLY: 472 + Math.abs(l) * 0.25,
        elRX: 368, elRY: 444 + r * 0.25, haRX: 316 + r * 0.5, haRY: 472 + Math.abs(r) * 0.25,
        headOffX: Math.sin(t * 2.2) * 6, headOffY: 10 + Math.sin(t * 4.4) * 4,
        gripMode: 0
      });
    },

    // Startled recoil: leaning back, hands flying up to chest/shoulders with shock tremor
    gasp_recoil(t) {
      const trem = Math.sin(t * 14.0) * 4;
      return makePose({
        hipX: 252, hipY: 584, torsoLean: -0.14,
        shLX: 182, shLY: 274 + trem * 0.3, shRX: 326, shRY: 274 - trem * 0.3,
        elLX: 124, elLY: 368 + trem, haLX: 178 + trem, haLY: 288 - trem,
        elRX: 384, elRY: 368 - trem, haRX: 330 - trem, haRY: 288 + trem,
        headOffX: -6, headOffY: -6 + trem * 0.4,
        gripMode: 0
      });
    },

    // Actually lying HORIZONTAL asleep in bed (rendered horizontally on pillow under blanket!)
    sleep_bed(t) {
      const br = Math.sin(t * 1.8) * 5;
      return makePose({
        hipX: 256, hipY: 780, torsoLean: 0,
        lKneeX: 210, lKneeY: 840, lFootX: 204, lFootY: 940,
        rKneeX: 302, rKneeY: 840, rFootX: 308, rFootY: 940,
        shLX: 186, shLY: 490 + br, shRX: 326, shRY: 490 + br,
        elLX: 148, elLY: 590, haLX: 196, haLY: 540,
        elRX: 364, elRY: 590, haRX: 316, haRY: 540,
        headOffX: 0, headOffY: 22 + br * 0.4,
        gripMode: 0
      });
    },

    // Waking up in bed (matches reference photos): sitting up against headboard with BOTH arms stretched wide up in a morning stretch!
    wake_up(t) {
      const st = Math.sin(t * 2.1) * 10;
      const hipY = 748;
      const shY = 468;
      return makePose({
        hipX: 256, hipY, torsoLean: -0.06,
        lKneeX: 190, lKneeY: 830, lFootX: 180, lFootY: 945,
        rKneeX: 322, rKneeY: 830, rFootX: 332, rFootY: 945,
        shLX: 186, shLY: shY, shRX: 326, shRY: shY,
        elLX: 118, elLY: shY - 88 - st * 0.5, haLX: 64, haLY: shY - 186 - st,
        elRX: 394, elRY: shY - 88 - st * 0.5, haRX: 448, haRY: shY - 186 - st,
        headOffX: Math.sin(t * 1.5) * 4, headOffY: 16 - st * 0.3,
        gripMode: 0
      });
    },

    wake_stretch(t) {
      const st = Math.sin(t * 2.1) * 10;
      const hipY = 748, shY = 468;
      return makePose({
        hipX: 256, hipY, torsoLean: -0.06,
        lKneeX: 190, lKneeY: 830, lFootX: 180, lFootY: 945,
        rKneeX: 322, rKneeY: 830, rFootX: 332, rFootY: 945,
        shLX: 186, shLY: shY, shRX: 326, shRY: shY,
        elLX: 118, elLY: shY - 88 - st * 0.5, haLX: 64, haLY: shY - 186 - st,
        elRX: 394, elRY: shY - 88 - st * 0.5, haRX: 448, haRY: shY - 186 - st,
        headOffX: Math.sin(t * 1.5) * 4, headOffY: 16 - st * 0.3,
        gripMode: 0
      });
    },

    // Groggy shuffling walk: heavily slouched shoulders, drooping bobbing head, dragging sluggish steps, one hand rubbing drowsy eyes
    walk_groggy(t) {
      const cyc = t * Math.PI * 2;
      const stride = Math.sin(cyc) * 46;
      const liftL = Math.max(0, Math.cos(cyc)) * 16;
      const liftR = Math.max(0, -Math.cos(cyc)) * 16;
      const sway = Math.sin(cyc) * 14;
      const droop = 18 + Math.abs(Math.sin(cyc)) * 8;
      return makePose({
        hipX: 256 + sway * 0.6, hipY: 604 + Math.abs(Math.sin(cyc)) * 10, torsoLean: 0.28,
        lKneeX: 212 + stride * 0.65, lKneeY: 766 - liftL * 0.5, lFootX: 204 + stride, lFootY: 950 - liftL,
        rKneeX: 300 - stride * 0.65, rKneeY: 766 - liftR * 0.5, rFootX: 308 - stride, rFootY: 950 - liftR,
        shLX: 186 + sway * 0.5, shLY: 318 + droop * 0.4, shRX: 326 + sway * 0.5, shRY: 318 + droop * 0.4,
        elLX: 146 + sway * 0.4, elLY: 452, haLX: 162 - stride * 0.25, haLY: 562,
        elRX: 382 + sway * 0.4, elRY: 374, haRX: 288 + Math.sin(t * 4.5) * 8, haRY: 274,
        headOffX: sway * 0.9, headOffY: droop,
        gripMode: 0
      });
    },

    // Pointing a TV remote forward and clicking the power button
    click_remote(t) {
      const clk = Math.sin(t * 6.0) * 6;
      return makePose({
        hipX: 256, hipY: 584, torsoLean: 0.08,
        shLX: 186, shLY: 286, shRX: 326, shRY: 286,
        elLX: 142, elLY: 410, haLX: 166, haLY: 486,
        elRX: 392, elRY: 354, haRX: 458, haRY: 342 + clk * 0.4,
        headOffX: 4, headOffY: 4,
        gripMode: 1
      });
    },

    // Joyful skipping (not walking, not running — bouncy alternating hop-step with swinging arms!)
    skip(t) {
      const cyc = t * Math.PI * 2;
      const hop = Math.abs(Math.sin(cyc * 2)) * 54;
      const stride = Math.sin(cyc) * 76;
      const kneeUpL = Math.max(0, Math.sin(cyc)) * 88;
      const kneeUpR = Math.max(0, -Math.sin(cyc)) * 88;
      return makePose({
        hipX: 256, hipY: 564 - hop, torsoLean: 0.06,
        lKneeX: 214 + stride * 0.65, lKneeY: 742 - hop - kneeUpL, lFootX: 204 + stride, lFootY: 942 - hop - kneeUpL * 0.85,
        rKneeX: 298 - stride * 0.65, rKneeY: 742 - hop - kneeUpR, rFootX: 308 - stride, rFootY: 942 - hop - kneeUpR * 0.85,
        shLX: 184, shLY: 274 - hop, shRX: 328, shRY: 274 - hop,
        elLX: 126 - stride * 0.35, elLY: 368 - hop - kneeUpR * 0.4, haLX: 102 - stride * 0.55, haLY: 308 - hop - kneeUpR * 0.6,
        elRX: 386 + stride * 0.35, elRY: 368 - hop - kneeUpL * 0.4, haRX: 410 + stride * 0.55, haRY: 308 - hop - kneeUpL * 0.6,
        headOffX: Math.sin(cyc) * 6, headOffY: -hop * 0.25,
        gripMode: 0
      });
    },

    // Accidental trip & stumble forward — arms flailing, torso pitched forward
    trip_fall(t) {
      const flail = Math.sin(t * 15.0) * 26;
      return makePose({
        hipX: 278, hipY: 642, torsoLean: 0.52,
        lKneeX: 196, lKneeY: 760, lFootX: 132, lFootY: 882,
        rKneeX: 306, rKneeY: 790, rFootX: 274, rFootY: 942,
        shLX: 214, shLY: 366, shRX: 350, shRY: 354,
        elLX: 146, elLY: 412 + flail, haLX: 92, haLY: 356 + flail * 1.2,
        elRX: 418, elRY: 406 - flail, haRX: 472, haRY: 348 - flail * 1.2,
        headOffX: 28, headOffY: 32,
        gripMode: 0
      });
    },

    // Slipping backward (banana-peel slip): feet kicking up forward, body tipping back, arms windmilling!
    slip_fall(t) {
      const wm = Math.sin(t * 14.0) * 32;
      return makePose({
        hipX: 242, hipY: 668, torsoLean: -0.44,
        lKneeX: 266, lKneeY: 758, lFootX: 358, lFootY: 768,
        rKneeX: 328, rKneeY: 790, rFootX: 412, rFootY: 822,
        shLX: 162, shLY: 392, shRX: 294, shRY: 382,
        elLX: 102, elLY: 340 + wm, haLX: 64, haLY: 272 + wm * 1.2,
        elRX: 358, elRY: 344 - wm, haRX: 416, haRY: 284 - wm * 1.2,
        headOffX: -24, headOffY: 22,
        gripMode: 0
      });
    },

    // Getting blown away backward by heavy wind or blast!
    blown_away(t) {
      const gust = Math.sin(t * 18.0) * 14;
      const lift = 38 + Math.sin(t * 9.0) * 12;
      return makePose({
        hipX: 224, hipY: 576 - lift, torsoLean: -0.48,
        lKneeX: 256, lKneeY: 702 - lift, lFootX: 326, lFootY: 824 - lift + gust,
        rKneeX: 312, rKneeY: 726 - lift, rFootX: 388, rFootY: 842 - lift - gust,
        shLX: 146, shLY: 304 - lift, shRX: 278, shRY: 296 - lift,
        elLX: 84, elLY: 242 - lift + gust, haLX: 44, haLY: 186 - lift + gust * 1.3,
        elRX: 342, elRY: 252 - lift - gust, haRX: 404, haRY: 196 - lift - gust * 1.3,
        headOffX: -26, headOffY: -12 + gust * 0.3,
        gripMode: 0
      });
    },

    // Throwing a punch: crisp wind-up and snap punch forward with torso twist
    throw_punch(t) {
      const cyc = (t * 2.2) % 1.0;
      const ext = cyc < 0.28 ? -0.35 * (cyc / 0.28) : (cyc < 0.55 ? ((cyc - 0.28) / 0.27) : 1.0 - (cyc - 0.55) / 0.45);
      return makePose({
        hipX: 256 + ext * 18, hipY: 586, torsoLean: 0.14 + ext * 0.18,
        lKneeX: 196, lKneeY: 758, lFootX: 176, lFootY: 952,
        rKneeX: 316, rKneeY: 762, rFootX: 338, rFootY: 952,
        shLX: 186 + ext * 14, shLY: 288, shRX: 330 + ext * 18, shRY: 284,
        elLX: 136, elLY: 376, haLX: 196, haLY: 326,
        elRX: 374 + ext * 44, elRY: 318 - ext * 16, haRX: 356 + ext * 136, haRY: 302 - ext * 24,
        headOffX: 8 + ext * 10, headOffY: 4,
        gripMode: 0
      });
    },

    // Getting hit by a punch: snapped head-back recoil, knees buckling, arms flung outward
    get_punched(t) {
      const hit = Math.min(1, (t % 2.0) * 3.5);
      const jolt = Math.sin(t * 22.0) * 6 * (1 - hit * 0.4);
      return makePose({
        hipX: 242 - hit * 18, hipY: 616 + hit * 22, torsoLean: -0.34 * hit,
        lKneeX: 204, lKneeY: 774, lFootX: 194, lFootY: 952,
        rKneeX: 306, rKneeY: 778, rFootX: 322, rFootY: 952,
        shLX: 168, shLY: 318, shRX: 308, shRY: 314,
        elLX: 104, elLY: 368 + jolt, haLX: 62, haLY: 292 + jolt,
        elRX: 374, elRY: 368 - jolt, haRX: 428, haRY: 298 - jolt,
        headOffX: -28 * hit + jolt, headOffY: -14 * hit,
        gripMode: 0
      });
    },

    // Everyday drinking from a cup/mug
    drink_cup(t) {
      const sip = Math.max(0, Math.sin(t * 2.4));
      return makePose({
        hipX: 256, hipY: 580, torsoLean: -0.03 * sip,
        shLX: 186, shLY: 284, shRX: 326, shRY: 284,
        elLX: 146, elLY: 412, haLX: 164, haLY: 492,
        elRX: 374, elRY: 382 - sip * 36, haRX: 302 - sip * 32, haRY: 344 - sip * 78,
        headOffX: 0, headOffY: -4 * sip,
        gripMode: 1
      });
    },

    // Friendly overhead wave hello
    wave_hello(t) {
      const wv = Math.sin(t * 7.5) * 28;
      return makePose({
        hipX: 256, hipY: 578, torsoLean: 0.04,
        shLX: 186, shLY: 282, shRX: 328, shRY: 280,
        elLX: 144, elLY: 410, haLX: 162, haLY: 488,
        elRX: 392, elRY: 254, haRX: 422 + wv, haRY: 158 - Math.abs(wv) * 0.25,
        headOffX: Math.sin(t * 3.5) * 5, headOffY: 0,
        gripMode: 0
      });
    },

    // Low defensive crawl / ducking on floor
    crawl_floor(t) {
      const cr = Math.sin(t * 5.0) * 22;
      return makePose({
        hipX: 256, hipY: 742, torsoLean: 0.56,
        lKneeX: 192 + cr * 0.5, lKneeY: 842, lFootX: 144, lFootY: 944,
        rKneeX: 312 - cr * 0.5, rKneeY: 842, rFootX: 354, rFootY: 944,
        shLX: 204, shLY: 540, shRX: 318, shRY: 540,
        elLX: 162 + cr, elLY: 658, haLX: 152 + cr, haLY: 768,
        elRX: 356 - cr, elRY: 658, haRX: 368 - cr, haRY: 768,
        headOffX: 12, headOffY: 44,
        gripMode: 0
      });
    },

    // Alternating vertical climbing reach
    climb_up(t) {
      const cl = Math.sin(t * 5.2) * 34;
      return makePose({
        hipX: 256, hipY: 586 + Math.sin(t * 10.4) * 8, torsoLean: 0.10,
        lKneeX: 204, lKneeY: 730 - Math.max(0, cl), lFootX: 200, lFootY: 910 - Math.max(0, cl),
        rKneeX: 308, rKneeY: 730 - Math.max(0, -cl), rFootX: 312, rFootY: 910 - Math.max(0, -cl),
        shLX: 186, shLY: 286, shRX: 326, shRY: 286,
        elLX: 132, elLY: 222 - cl * 0.6, haLX: 162, haLY: 132 - cl,
        elRX: 380, elRY: 222 + cl * 0.6, haRX: 350, haRY: 132 + cl,
        headOffX: 0, headOffY: -12,
        gripMode: 1
      });
    },

    // Arms crossed defensively shielding face from blast/debris
    shield_face(t) {
      const tr = Math.sin(t * 16.0) * 5;
      return makePose({
        hipX: 252, hipY: 618, torsoLean: -0.18,
        lKneeX: 204, lKneeY: 774, lFootX: 194, lFootY: 952,
        rKneeX: 306, rKneeY: 774, rFootX: 318, rFootY: 952,
        shLX: 182, shLY: 318, shRX: 326, shRY: 318,
        elLX: 146, elLY: 368 + tr, haLX: 274 + tr, haLY: 236,
        elRX: 366, elRY: 368 - tr, haRX: 238 - tr, haRY: 244,
        headOffX: -6 + tr * 0.5, headOffY: 10,
        gripMode: 0
      });
    },

    // Jumping up in joy with both fists raised!
    celebrate_jump(t) {
      const jp = Math.abs(Math.sin(t * 5.6)) * 68;
      return makePose({
        hipX: 256, hipY: 570 - jp, torsoLean: -0.04,
        lKneeX: 196, lKneeY: 742 - jp, lFootX: 178, lFootY: 924 - jp * 0.9,
        rKneeX: 316, rKneeY: 742 - jp, rFootX: 334, rFootY: 924 - jp * 0.9,
        shLX: 184, shLY: 274 - jp, shRX: 328, shRY: 274 - jp,
        elLX: 118, elLY: 206 - jp, haLX: 88, haLY: 104 - jp,
        elRX: 394, elRY: 206 - jp, haRX: 424, haRY: 104 - jp,
        headOffX: 0, headOffY: -10 - jp * 0.2,
        gripMode: 0
      });
    },

    // Collapsing limp AND lying flat horizontally on the floor!
    faint_drop(t) {
      const f = Math.min(1, t / 0.45);
      const e = f * f;
      return makePose({
        hipX: 256, hipY: lerp(600, 740, e), torsoLean: lerp(0.08, 0.25, e),
        lKneeX: 204, lKneeY: lerp(765, 810, e), lFootX: 192, lFootY: 948,
        rKneeX: 308, rKneeY: lerp(765, 810, e), rFootX: 320, rFootY: 948,
        shLX: 186, shLY: lerp(300, 460, e), shRX: 326, shRY: lerp(300, 460, e),
        elLX: 138, elLY: lerp(420, 560, e), haLX: 118, haLY: lerp(520, 640, e),
        elRX: 374, elRY: lerp(420, 560, e), haRX: 394, haRY: lerp(520, 640, e),
        headOffX: 8 * e, headOffY: 16 * e,
        gripMode: 0
      });
    },

    // Lying completely flat on the floor (unconscious / knocked out)
    lie_floor(t) {
      return makePose({
        hipX: 256, hipY: 740, torsoLean: 0.12,
        lKneeX: 204, lKneeY: 810, lFootX: 192, lFootY: 948,
        rKneeX: 308, rKneeY: 810, rFootX: 320, rFootY: 948,
        shLX: 186, shLY: 460, shRX: 326, shRY: 460,
        elLX: 136, elLY: 560, haLX: 116, haLY: 640,
        elRX: 376, elRY: 560, haRX: 396, haRY: 640,
        headOffX: 8, headOffY: 16,
        gripMode: 0
      });
    },

    // Crisp hand-to-forehead salute
    salute(t) {
      return makePose({
        hipX: 256, hipY: 578, torsoLean: -0.02,
        shLX: 186, shLY: 282, shRX: 326, shRY: 282,
        elLX: 156, elLY: 416, haLX: 168, haLY: 506,
        elRX: 404, elRY: 286, haRX: 296, haRY: 186,
        headOffX: 0, headOffY: -2,
        gripMode: 0
      });
    },

    // Kneeling down low on one knee with a magnifying glass to genuinely examine a rock/clue on the ground or table!
    kneel_inspect(t) {
      const scan = Math.sin(t * 2.8) * 16;
      return makePose({
        hipX: 244, hipY: 734, torsoLean: 0.34,
        lKneeX: 194, lKneeY: 856, lFootX: 146, lFootY: 948,
        rKneeX: 306, rKneeY: 818, rFootX: 318, rFootY: 948,
        shLX: 196, shLY: 468, shRX: 326, shRY: 462,
        elLX: 162, elLY: 598, haLX: 186, haLY: 716,
        elRX: 392, elRY: 536 + scan * 0.25, haRX: 446 + scan * 0.6, haRY: 574 + Math.abs(scan) * 0.2,
        headOffX: 18 + scan * 0.3, headOffY: 32,
        gripMode: 1, handProp: 'magnifier'
      });
    },

    // Deep respectful court bow
    bow_respect(t) {
      const b = Math.min(1, t * 1.4);
      const e = b * b * (3 - 2 * b);
      return makePose({
        hipX: 256, hipY: 604 + e * 22, torsoLean: 0.48 * e,
        lKneeX: 212, lKneeY: 766, lFootX: 204, lFootY: 952,
        rKneeX: 300, rKneeY: 766, rFootX: 308, rFootY: 952,
        shLX: 188, shLY: 292 + e * 86, shRX: 324, shRY: 292 + e * 86,
        elLX: 156, elLY: 410 + e * 62, haLX: 236, haLY: 412 + e * 52,
        elRX: 356, elRY: 410 + e * 62, haRX: 276, haLY: 412 + e * 52,
        headOffX: 16 * e, headOffY: 36 * e,
        gripMode: 0
      });
    },

    // Raising hidden fist to mouth and swallowing the stone!
    swallow_stone(t) {
      const u = Math.min(1, (t % 3.5) / 1.4);
      const tilt = u > 0.45 ? (u - 0.45) / 0.55 : 0;
      return makePose({
        hipX: 256, hipY: 582, torsoLean: -0.10 * tilt,
        shLX: 186, shLY: 284, shRX: 326, shRY: 284,
        elLX: 146, elLY: 410, haLX: 184, haLY: 432,
        elRX: 374, elRY: 342 - u * 44, haRX: 276, haRY: 254 - u * 44,
        headOffX: -4 * tilt, headOffY: -12 * tilt,
        gripMode: 1
      });
    },

    // Leaning sideways with hand cupped by mouth whispering a sly scheme
    whisper_scheme(t) {
      const w = Math.sin(t * 5.0) * 5;
      return makePose({
        hipX: 244, hipY: 588, torsoLean: 0.22,
        shLX: 174, shLY: 296, shRX: 314, shRY: 292,
        elLX: 132, elLY: 418, haLX: 152, haLY: 492,
        elRX: 366, elRY: 346, haRX: 266 + w, haRY: 248,
        headOffX: -14, headOffY: 8 + w * 0.4,
        gripMode: 0
      });
    },

    // Ramming shoulder repeatedly into a locked door (Zelva #2 yacht hook!)
    shoulder_bash(t) {
      const cyc = (t * 2.4) % 1.0;
      const slam = cyc < 0.35 ? -0.3 * (cyc / 0.35) : (cyc < 0.55 ? ((cyc - 0.35) / 0.20) : 1.0 - (cyc - 0.55) / 0.45);
      return makePose({
        hipX: 256 + slam * 34, hipY: 594, torsoLean: 0.22 + slam * 0.24,
        lKneeX: 192, lKneeY: 766, lFootX: 170, lFootY: 952,
        rKneeX: 318, rKneeY: 768, rFootX: 342, rFootY: 952,
        shLX: 186 + slam * 30, shLY: 294, shRX: 332 + slam * 42, shRY: 288,
        elLX: 146 + slam * 20, elLY: 394, haLX: 224 + slam * 26, haLY: 376,
        elRX: 364 + slam * 46, elRY: 386, haRX: 294 + slam * 38, haRY: 368,
        headOffX: 14 + slam * 22, headOffY: 12,
        gripMode: 0
      });
    },

    // Warm two-arm reunion embrace / hug
    hug_embrace(t) {
      const sq = Math.sin(t * 2.6) * 8;
      return makePose({
        hipX: 256, hipY: 582, torsoLean: 0.12,
        shLX: 186, shLY: 286, shRX: 326, shRY: 286,
        elLX: 128, elLY: 366, haLX: 238 + sq, haLY: 342,
        elRX: 384, elRY: 366, haRX: 274 - sq, haRY: 342,
        headOffX: 6, headOffY: 8,
        gripMode: 0
      });
    },

    // Frantic drowning struggle in water: natural human elbows reaching up & splashing (never mantis-bent!)
    drown_struggle(t) {
      const bob = Math.sin(t * 5.2) * 16;
      const flL = Math.sin(t * 7.8);
      const flR = Math.sin(t * 7.8 + Math.PI);
      return makePose({
        hipX: 256, hipY: 675 + bob, torsoLean: Math.sin(t * 3.8) * 0.09,
        lKneeX: 214, lKneeY: 820, lFootX: 204, lFootY: 950,
        rKneeX: 298, rKneeY: 820, rFootX: 308, rFootY: 950,
        shLX: 186, shLY: 386 + bob, shRX: 326, shRY: 386 + bob,
        elLX: 124 - flL * 14, elLY: 360 + bob - flL * 26, haLX: 96 - flL * 18, haLY: 238 + bob - flL * 52,
        elRX: 388 + flR * 14, elRY: 360 + bob - flR * 26, haRX: 416 + flR * 18, haRY: 238 + bob - flR * 52,
        headOffX: Math.sin(t * 5.2) * 6, headOffY: 10 + bob * 0.5,
        gripMode: 0
      });
    },

    // Genuinely drowning / thrashing CHEST-DEEP in water: frantic arms flailing above waterline, head bobbing & gasping!
    drown_thrash(t) {
      const flail = Math.sin(t * 11.5);
      const bob = Math.sin(t * 5.2) * 26;
      return makePose({
        hipX: 256, hipY: 710 + bob, torsoLean: Math.sin(t * 6.0) * 0.12,
        lKneeX: 210, lKneeY: 840, lFootX: 204, lFootY: 950,
        rKneeX: 302, rKneeY: 840, rFootX: 308, rFootY: 950,
        shLX: 186, shLY: 422 + bob, shRX: 326, shRY: 422 + bob,
        elLX: 122, elLY: 342 + bob - flail * 42, haLX: 84 + flail * 24, haLY: 222 + bob - flail * 62,
        elRX: 390, elRY: 342 + bob + flail * 42, haRX: 428 - flail * 24, haRY: 222 + bob + flail * 62,
        headOffX: Math.sin(t * 7.5) * 8, headOffY: 16 + bob * 0.85,
        gripMode: 0
      });
    },

    // Treading / swimming chest-deep in water with steady sweeping strokes
    swim_tread(t) {
      const sw = Math.sin(t * 4.8);
      const bob = Math.sin(t * 3.2) * 14;
      return makePose({
        hipX: 256, hipY: 715 + bob, torsoLean: 0.08,
        lKneeX: 210, lKneeY: 840, lFootX: 204, lFootY: 950,
        rKneeX: 302, rKneeY: 840, rFootX: 308, rFootY: 950,
        shLX: 186, shLY: 430 + bob, shRX: 326, shRY: 430 + bob,
        elLX: 120 - sw * 18, elLY: 472 + bob, haLX: 92 - sw * 34, haLY: 446 + bob - Math.abs(sw) * 16,
        elRX: 392 + sw * 18, elRY: 472 + bob, haRX: 420 + sw * 34, haRY: 446 + bob - Math.abs(sw) * 16,
        headOffX: sw * 5, headOffY: 14 + bob * 0.7,
        gripMode: 0
      });
    },

    // True mid-air fall (rotated back-down horizontally in draw() matching ca390bdc.jpeg): legs kicked up, arms flailing upward
    fall_air(t) {
      const fl = Math.sin(t * 16.0) * 34;
      const kk = Math.sin(t * 14.0) * 28;
      return makePose({
        hipX: 256, hipY: 580, torsoLean: -0.18,
        lKneeX: 204 + kk, lKneeY: 730, lFootX: 186 + kk * 1.3, lFootY: 910,
        rKneeX: 308 - kk, rKneeY: 730, rFootX: 326 - kk * 1.3, rFootY: 910,
        shLX: 184, shLY: 286, shRX: 328, shRY: 286,
        elLX: 108, elLY: 222 + fl, haLX: 76, haLY: 124 + fl * 1.2,
        elRX: 404, elRY: 222 - fl, haRX: 436, haRY: 124 - fl * 1.2,
        headOffX: 0, headOffY: -6,
        gripMode: 0
      });
    },

    // Holding a phone in front of chest/eye level, looking down at it and tapping with other hand
    check_phone(t) {
      const tap = Math.sin(t * 5.8) * 9;
      const breath = Math.sin(t * 2.2) * 4;
      return makePose({
        hipX: 256, hipY: 582 + breath * 0.3, torsoLean: 0.11,
        shLX: 188, shLY: 286 + breath * 0.4, shRX: 324, shRY: 286 + breath * 0.4,
        elLX: 152, elLY: 416, haLX: 234 + tap * 0.35, haLY: 374 - Math.abs(tap) * 0.5,
        elRX: 364, elRY: 412, haRX: 278, haLY: 368 + breath * 0.5,
        headOffX: 2, headOffY: 16 + Math.sin(t * 2.0) * 2,
        gripMode: 1
      });
    },

    // True L-shaped seated pose (matches reference photo): thighs extend forward horizontally, shins drop vertically, hands clasped on lap
    sit_sofa(t) {
      const b = Math.sin(t * 1.9) * 3;
      return makePose({
        hipX: 212, hipY: 678 + b * 0.3, torsoLean: 0.08,
        lKneeX: 318, lKneeY: 696, lFootX: 332, lFootY: 946,
        rKneeX: 356, rKneeY: 704, rFootX: 372, rFootY: 946,
        shLX: 164, shLY: 382 + b * 0.4, shRX: 278, shRY: 382 + b * 0.4,
        elLX: 168, elLY: 518, haLX: 274, haLY: 618,
        elRX: 304, elRY: 518, haRX: 296, haLY: 618,
        headOffX: 8 + Math.sin(t * 1.4) * 4, headOffY: 14 + b * 0.3,
        gripMode: 0
      });
    },

    // Thoughtful chin-rest pose: one hand on chin, other arm folded across torso
    think_chin(t) {
      const sway = Math.sin(t * 1.8) * 5;
      return makePose({
        hipX: 256 + sway * 0.4, hipY: 580, torsoLean: 0.05,
        shLX: 186, shLY: 284, shRX: 326, shRY: 284,
        elLX: 146, elLY: 410, haLX: 266, haLY: 422,
        elRX: 354, elRY: 404, haRX: 274 + sway * 0.3, haRY: 266,
        headOffX: 4 + sway * 0.5, headOffY: 4,
        gripMode: 0
      });
    },

    // Leaning forward reaching out to grab/pick up an object
    reach_grab(t) {
      const r = Math.sin(t * 3.4) * 14;
      return makePose({
        hipX: 262, hipY: 598, torsoLean: 0.28,
        shLX: 194, shLY: 306, shRX: 334, shRY: 302,
        elLX: 158, elLY: 420, haLX: 174, haLY: 492,
        elRX: 406, elRY: 356 + r * 0.3, haRX: 472, haRY: 382 + r * 0.5,
        headOffX: 12, headOffY: 12,
        gripMode: 1
      });
    },

    // Disbelieving head shake with waving hand
    head_shake(t) {
      const sh = Math.sin(t * 7.2) * 12;
      const wv = Math.sin(t * 5.0) * 16;
      return makePose({
        hipX: 256, hipY: 580, torsoLean: -0.04,
        shLX: 186, shLY: 284, shRX: 326, shRY: 284,
        elLX: 140, elLY: 408, haLX: 162, haLY: 478,
        elRX: 388, elRY: 376, haRX: 372 + wv, haRY: 304 - Math.abs(wv) * 0.3,
        headOffX: sh, headOffY: 2,
        gripMode: 0
      });
    }
  };

  function blendPoses(pA, pB, weight) {
    const w = Math.max(0, Math.min(1, weight));
    if (w <= 0.001) return pA;
    if (w >= 0.999) return pB;
    const out = {};
    for (const k in pA) {
      const a = pA[k], b = pB[k];
      // Joint angles are numbers and interpolate. Flags (gripMode) and names (handProp) are not:
      // lerping them yields NaN / "magnifierNaN", so the hand prop would vanish for the whole
      // blend and then pop in. They hand over at the midpoint instead.
      if (k === 'gripMode' || typeof a !== 'number' || typeof b !== 'number') out[k] = w < 0.5 ? a : b;
      else out[k] = lerp(a, b, w);
    }
    return out;
  }

  class Character25D {
    constructor(options = {}) {
      this.canvasW = options.canvasW || 512;
      this.canvasH = options.canvasH || 1024;
      this.forwardVector = (options.forwardVector || new THREE.Vector3(0.45, 0, -1.0)).clone().normalize();
      this.archetypeId = options.archetype || 'ref_guy';
      this.mouthState = 'closed';
      this.eyeState = 'neutral';
      this.gazeX = 0;
      this._lastAngle = null;
      this.expression = 'neutral';
      this.activeView = 'front';
      this.action = 'walk';
      this.prevAction = 'walk';
      this.blendWeight = 1.0;
      this.actionTime = 0;
      this.prevActionTime = 0;
      this.lastPose = null;
      this.colorProgress = 0;
      this.lastRenderedKey = '';

      this.liveCanvas = document.createElement('canvas');
      this.liveCanvas.width = this.canvasW;
      this.liveCanvas.height = this.canvasH;
      this.liveCtx = this.liveCanvas.getContext('2d');

      this.texture = new THREE.CanvasTexture(this.liveCanvas);
      this.texture.minFilter = THREE.LinearFilter;
      this.texture.magFilter = THREE.LinearFilter;

      const worldHeight = options.height || 5.85;
      const worldWidth = worldHeight * (this.canvasW / this.canvasH);
      this.worldHeight = worldHeight;
      this.worldWidth = worldWidth;

      const geo = new THREE.PlaneGeometry(worldWidth, worldHeight);
      const mat = new THREE.MeshBasicMaterial({
        map: this.texture,
        transparent: true,
        alphaTest: 0.45,
        depthWrite: true,
        side: THREE.DoubleSide
      });

      this.mesh = new THREE.Mesh(geo, mat);
      this.baseY = options.y !== undefined ? options.y : worldHeight * 0.5;
      this.mesh.position.set(
        options.x !== undefined ? options.x : -2.4,
        this.baseY,
        options.z !== undefined ? options.z : 2.35
      );

      this._renderArticulatedFrame(0);
    }

    setArchetype(id) {
      if (HumanArchetypes[id]) {
        this.archetypeId = id;
        const b = HumanArchetypes[id].build;
        const s = b === 'child' ? 0.76 : (b === 'broad_hero' ? 1.08 : (b === 'stocky' ? 0.96 : 1.0));
        this.mesh.scale.set(s, s, 1);
        this.lastRenderedKey = '';
      }
    }

    setPlacement(x, yGround, z, forwardVec) {
      this.baseY = yGround + this.worldHeight * 0.5 * (this.mesh.scale.y || 1);
      this.mesh.position.set(x, this.baseY, z);
      if (forwardVec) this.forwardVector.copy(forwardVec).normalize();
    }

    _lerpHex(c1, c2, t) {
      const r1 = (c1 >> 16) & 255, g1 = (c1 >> 8) & 255, b1 = c1 & 255;
      const r2 = (c2 >> 16) & 255, g2 = (c2 >> 8) & 255, b2 = c2 & 255;
      return `rgb(${Math.round(lerp(r1, r2, t))},${Math.round(lerp(g1, g2, t))},${Math.round(lerp(b1, b2, t))})`;
    }

    _drawSeamlessLimbChain(ctx, ax, ay, bx, by, cx, cy, wUpper, wMid, wLower, fillColor, rng) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.strokeStyle = '#14141a';
      ctx.lineWidth = wUpper * 2 + 9;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      ctx.lineWidth = wMid * 2 + 9;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(cx, cy); ctx.stroke();

      ctx.strokeStyle = fillColor;
      ctx.lineWidth = wUpper * 2;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      ctx.lineWidth = wLower * 2 + 4;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(cx, cy); ctx.stroke();

      ctx.fillStyle = fillColor;
      ctx.beginPath(); ctx.arc(bx, by, wMid, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      drawGraphiteHatching(ctx, (ax + bx) * 0.5, (ay + by) * 0.5, wUpper * 0.9, wUpper * 0.55, Math.atan2(by - ay, bx - ax) + 0.4, 6, { rng, alpha: 0.16, width: 1.0 });
      drawGraphiteHatching(ctx, (bx + cx) * 0.5, (by + cy) * 0.5, wLower * 0.9, wLower * 0.55, Math.atan2(cy - by, cx - bx) + 0.4, 6, { rng, alpha: 0.16, width: 1.0 });
      drawGraphiteBezier(ctx, bx - wMid * 0.5, by - 2, bx, by + 4, bx + wMid * 0.4, by + 2, bx + wMid * 0.6, by - 3, { passes: 2, width: 1.4, alpha: 0.48, steps: 4, rng });
    }

    _drawAnatomicalHand(ctx, wx, wy, forearmAngle, sideSign, gripAmount, skinFill, rng) {
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(forearmAngle - Math.PI * 0.5);

      const isGripping = gripAmount > 0.5;
      const thumbDir = sideSign;

      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = skinFill;
      ctx.strokeStyle = 'rgba(26, 26, 31, 0.88)';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(-10, -2); ctx.lineTo(10, -2); ctx.lineTo(14, 18); ctx.lineTo(-14, 18);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      ctx.beginPath();
      if (isGripping) {
        ctx.moveTo(thumbDir * 10, 4); ctx.quadraticCurveTo(thumbDir * 22, 8, thumbDir * 18, 22); ctx.lineTo(thumbDir * 11, 20);
      } else {
        ctx.moveTo(thumbDir * 10, 4); ctx.quadraticCurveTo(thumbDir * 24, 12, thumbDir * 21, 24); ctx.lineTo(thumbDir * 13, 22);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();

      const fingerOffsets = [-10, -3.5, 3.5, 10];
      const fingerLens = isGripping ? [14, 15, 14, 11] : [20, 23, 21, 16];
      for (let f = 0; f < 4; f++) {
        const fx = fingerOffsets[f], fl = fingerLens[f];
        ctx.beginPath();
        ctx.moveTo(fx - 2.6, 17); ctx.lineTo(fx - 2.2, 17 + fl);
        ctx.arc(fx, 17 + fl, 2.3, Math.PI, 0, true);
        ctx.lineTo(fx + 2.6, 17); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    _drawHandProp(ctx, hx, hy, propType, time, rng) {
      if (!propType) return;
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      if (propType === 'magnifier') {
        // Hand-held Brass/Dark Magnifying Glass gripped directly in the Art Expert's hand!
        ctx.translate(hx, hy);
        ctx.rotate(-0.55 + Math.sin(time * 2.8) * 0.12);
        ctx.fillStyle = '#3b404c';
        ctx.strokeStyle = '#18181f';
        ctx.lineWidth = 2.6;
        // Handle gripped in palm
        ctx.beginPath(); ctx.roundRect(-7, -8, 14, 54, 5); ctx.fill(); ctx.stroke();
        // Lens glass + rim extending out from fingers
        ctx.fillStyle = 'rgba(205, 238, 248, 0.58)';
        ctx.beginPath(); ctx.arc(0, -48, 34, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#2d323e'; ctx.lineWidth = 7; ctx.stroke();
        // Specular glass glint
        ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, -48, 23, -2.4, -1.4); ctx.stroke();
      } else if (propType === 'coins') {
        // 3 Gleaming Gold Coins resting directly in the Street Vendor's open palm!
        const coinPos = [[-8, 6], [6, 2], [-1, -4]];
        coinPos.forEach(([cx, cy], idx) => {
          ctx.fillStyle = idx === 2 ? '#ffd54f' : '#e6b43c';
          ctx.strokeStyle = '#6e4e12';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.ellipse(hx + cx, hy + cy, 11, 7.5, -0.15, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        });
      } else if (propType === 'pocket_watch' || propType === 'pocket_watch_smoking') {
        // Shattered Brass/Gold Pocket Watch gripped in palm with dangling chain
        ctx.translate(hx, hy - 14);
        ctx.strokeStyle = '#785618';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, 26);
        ctx.quadraticCurveTo(18, 52, 6, 78);
        ctx.stroke();
        ctx.strokeStyle = '#b68928';
        ctx.lineWidth = 4.5;
        ctx.beginPath(); ctx.arc(0, -30, 8, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#ecc85c';
        ctx.strokeStyle = '#18181f';
        ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f7f3e6';
        ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3b3d45';
        ctx.beginPath(); ctx.arc(4, -3, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#18181f';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(4, -3); ctx.lineTo(-11, -13);
        ctx.moveTo(4, -3); ctx.lineTo(-13, 8);
        ctx.moveTo(4, -3); ctx.lineTo(15, 10);
        ctx.stroke();
        if (propType === 'pocket_watch_smoking') {
          // Wedged brass/lead bullet tip + curling ink smoke wisps
          ctx.fillStyle = '#a87d32';
          ctx.beginPath(); ctx.ellipse(7, -6, 6.5, 4.5, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(40,42,48,0.68)';
          ctx.lineWidth = 2.2;
          for (let s = 0; s < 2; s++) {
            const ox = s * 10 - 4;
            const wv = Math.sin(time * 5 + s) * 8;
            ctx.beginPath();
            ctx.moveTo(4 + ox, -16);
            ctx.quadraticCurveTo(ox + wv, -38, ox - wv * 0.7, -62);
            ctx.stroke();
          }
        }
      } else if (propType === 'rifle') {
        // Long two-handed sketched rifle (wooden stock, receiver, long dark steel barrel & front sight)
        ctx.translate(hx, hy);
        ctx.strokeStyle = '#141418';
        ctx.lineWidth = 2.6;
        ctx.fillStyle = '#7c5334';
        ctx.beginPath();
        ctx.moveTo(-125, -4); ctx.lineTo(-42, -10); ctx.lineTo(-42, 8); ctx.lineTo(-128, 22); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2d313a';
        ctx.fillRect(-44, -13, 46, 17); ctx.strokeRect(-44, -13, 46, 17);
        ctx.beginPath(); ctx.arc(-28, 10, 8, 0, Math.PI); ctx.stroke();
        ctx.fillStyle = '#8b5e3c';
        ctx.fillRect(2, -7, 42, 11); ctx.strokeRect(2, -7, 42, 11);
        ctx.fillStyle = '#262930';
        ctx.fillRect(2, -14, 112, 8); ctx.strokeRect(2, -14, 112, 8);
        ctx.fillRect(104, -20, 4, 6);
      } else if (propType === 'pistol') {
        // Dark steel revolver gripped in shooter's hand
        ctx.translate(hx, hy);
        ctx.fillStyle = '#2d3038';
        ctx.strokeStyle = '#141418';
        ctx.lineWidth = 2.6;
        // Grip
        ctx.beginPath(); ctx.roundRect(-8, -4, 16, 26, 4); ctx.fill(); ctx.stroke();
        // Barrel & receiver
        ctx.beginPath(); ctx.roundRect(-6, -20, 56, 15, 3); ctx.fill(); ctx.stroke();
        // Cylinder bulge
        ctx.fillStyle = '#484c58';
        ctx.beginPath(); ctx.roundRect(6, -18, 18, 13, 3); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }

    _drawBoot(ctx, fx, fy, dirX, fillColor, rng) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = fillColor;
      ctx.beginPath();
      ctx.moveTo(fx - 18, fy - 12); ctx.lineTo(fx + dirX * 40, fy + 8);
      ctx.lineTo(fx + dirX * 36, fy + 26); ctx.lineTo(fx - 22, fy + 24);
      ctx.closePath(); ctx.fill();
      ctx.restore();
      drawGraphiteBezier(ctx, fx - 18, fy - 12, fx + dirX * 14, fy - 4, fx + dirX * 36, fy + 2, fx + dirX * 38, fy + 16, { passes: 3, width: 2.2, alpha: 0.78, jitter: 1.5, steps: 6, rng });
      drawGraphiteBezier(ctx, fx + dirX * 38, fy + 16, fx + dirX * 18, fy + 28, fx - 8, fy + 28, fx - 22, fy + 22, { passes: 3, width: 2.2, alpha: 0.78, jitter: 1.5, steps: 6, rng });
      drawGraphiteBezier(ctx, fx - 22, fy + 22, fx - 22, fy + 8, fx - 20, fy - 4, fx - 18, fy - 12, { passes: 3, width: 2.0, alpha: 0.74, jitter: 1.4, steps: 5, rng });
    }

    /**
     * FIXED NECK: Drawn BEFORE the jacket collar so it tucks cleanly inside the shirt (ZERO floating box!)
     */
    _drawNeckUnderCollar(ctx, hx, hy, shMidX, shMidY, skinFill, rng) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = skinFill;
      ctx.beginPath();
      ctx.moveTo(hx - 20, hy + 40);
      ctx.lineTo(hx + 20, hy + 40);
      ctx.lineTo(shMidX + 26, shMidY + 14);
      ctx.lineTo(shMidX - 26, shMidY + 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      drawGraphiteBezier(ctx, hx - 20, hy + 46, hx - 21, hy + 68, shMidX - 24, shMidY - 8, shMidX - 24, shMidY + 4, { passes: 3, width: 2.0, alpha: 0.76, steps: 5, rng });
      drawGraphiteBezier(ctx, hx + 20, hy + 46, hx + 21, hy + 68, shMidX + 24, shMidY - 8, shMidX + 24, shMidY + 4, { passes: 3, width: 2.0, alpha: 0.76, steps: 5, rng });
      drawGraphiteHatching(ctx, hx, hy + 62, 18, 10, -0.45, 9, { rng, alpha: 0.24, width: 1.0 });
    }

    /**
     * SCULPTED ANATOMICAL MALE HEAD (Squared Jaw, Connected Sideburns, Full Textured Hair, Natural Beard!)
     */
    _drawHead(ctx, hx, hy, cView, arch, colors, rng) {
      const isFemale = arch.gender === 'female';
      const isBack = (cView === 'back' || cView === 'back-right');

      // Back layer of long female hair (drapes behind shoulders/neck!)
      if (isFemale && (arch.hairStyle === 'shoulder_brown' || arch.hairStyle === 'silver_bob' || arch.hairStyle === 'ponytail')) {
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = colors.hair;
        if (arch.hairStyle === 'shoulder_brown') {
          ctx.beginPath();
          ctx.moveTo(hx - 46, hy - 18);
          ctx.bezierCurveTo(hx - 54, hy + 28, hx - 58, hy + 72, hx - 40, hy + 96);
          ctx.lineTo(hx + 40, hy + 96);
          ctx.bezierCurveTo(hx + 58, hy + 72, hx + 54, hy + 28, hx + 46, hy - 18);
          ctx.closePath(); ctx.fill();
          drawGraphiteBezier(ctx, hx - 46, hy - 14, hx - 54, hy + 30, hx - 54, hy + 72, hx - 38, hy + 94, { passes: 3, width: 2.0, alpha: 0.78, steps: 6, rng });
          drawGraphiteBezier(ctx, hx + 46, hy - 14, hx + 54, hy + 30, hx + 54, hy + 72, hx + 38, hy + 94, { passes: 3, width: 2.0, alpha: 0.78, steps: 6, rng });
        } else if (arch.hairStyle === 'silver_bob') {
          ctx.beginPath();
          ctx.moveTo(hx - 46, hy - 20);
          ctx.bezierCurveTo(hx - 56, hy + 10, hx - 52, hy + 46, hx - 34, hy + 56);
          ctx.lineTo(hx + 34, hy + 56);
          ctx.bezierCurveTo(hx + 52, hy + 46, hx + 56, hy + 10, hx + 46, hy - 20);
          ctx.closePath(); ctx.fill();
          drawGraphiteBezier(ctx, hx - 45, hy - 16, hx - 55, hy + 12, hx - 50, hy + 44, hx - 33, hy + 55, { passes: 3, width: 1.9, alpha: 0.74, steps: 5, rng });
          drawGraphiteBezier(ctx, hx + 45, hy - 16, hx + 55, hy + 12, hx + 50, hy + 44, hx + 33, hy + 55, { passes: 3, width: 1.9, alpha: 0.74, steps: 5, rng });
        } else if (arch.hairStyle === 'ponytail') {
          const px = cView === 'front-right' ? hx - 44 : hx - 36;
          ctx.beginPath();
          ctx.ellipse(px, hy + 14, 18, 34, 0.25, 0, Math.PI * 2);
          ctx.fill();
          drawGraphiteBezier(ctx, px - 14, hy - 10, px - 22, hy + 18, px - 12, hy + 42, px + 6, hy + 46, { passes: 3, width: 1.8, alpha: 0.74, steps: 5, rng });
        }
        ctx.restore();
      }

      // Ears
      if (!isBack && cView === 'front') {
        ctx.save(); ctx.fillStyle = colors.skin;
        const ew = isFemale ? 6 : 8, eh = isFemale ? 12 : 15;
        ctx.beginPath(); ctx.ellipse(hx - (isFemale ? 38 : 43), hy + 4, ew, eh, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(hx + (isFemale ? 38 : 43), hy + 4, ew, eh, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (!isBack && cView === 'front-right') {
        ctx.save(); ctx.fillStyle = colors.skin;
        ctx.beginPath(); ctx.ellipse(hx - (isFemale ? 37 : 42), hy + 4, isFemale ? 7 : 9, isFemale ? 13 : 16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        drawGraphiteBezier(ctx, hx - 36, hy - 9, hx - 48, hy - 2, hx - 46, hy + 16, hx - 35, hy + 17, { passes: 2, width: 1.5, alpha: 0.68, steps: 5, rng });
      }

      // Head Silhouette: Soft tapered oval for Female vs Sculpted squared jaw for Male!
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = isBack ? (arch.bald ? colors.skin : colors.hair) : colors.skin;
      ctx.beginPath();
      if (isFemale) {
        ctx.moveTo(hx - 37, hy - 16);
        ctx.bezierCurveTo(hx - 40, hy - 50, hx - 18, hy - 62, hx, hy - 62);
        ctx.bezierCurveTo(hx + 18, hy - 62, hx + 40, hy - 50, hx + 37, hy - 16);
        ctx.bezierCurveTo(hx + 36, hy + 18, hx + 24, hy + 46, hx, hy + 52);
        ctx.bezierCurveTo(hx - 24, hy + 46, hx - 36, hy + 18, hx - 37, hy - 16);
      } else {
        ctx.moveTo(hx - 42, hy - 18);
        ctx.bezierCurveTo(hx - 46, hy - 54, hx - 22, hy - 66, hx, hy - 66);
        ctx.bezierCurveTo(hx + 22, hy - 66, hx + 46, hy - 54, hx + 42, hy - 18);
        ctx.lineTo(hx + 40, hy + 16);
        ctx.quadraticCurveTo(hx + 36, hy + 44, hx + 16, hy + 54);
        ctx.quadraticCurveTo(hx, hy + 58, hx - 16, hy + 54);
        ctx.quadraticCurveTo(hx - 36, hy + 44, hx - 40, hy + 16);
      }
      ctx.closePath();
      ctx.fill();

      // Hair Crown / Flat Cap / Bald Dome
      if (!isBack && !arch.bald) {
        ctx.fillStyle = colors.hair;
        ctx.beginPath();
        if (arch.flatCap) {
          // 1940s British flat cap (London Street Vendor ref_05.jpg!)
          ctx.moveTo(hx - 48, hy - 18);
          ctx.bezierCurveTo(hx - 50, hy - 58, hx - 10, hy - 70, hx + 28, hy - 60);
          ctx.bezierCurveTo(hx + 54, hy - 50, hx + 58, hy - 26, hx + 52, hy - 16);
          ctx.quadraticCurveTo(hx + 10, hy - 24, hx - 48, hy - 18);
        } else if (isFemale) {
          // Soft parted feminine hair crown sweeping around forehead
          ctx.moveTo(hx - 44, hy + 10);
          ctx.bezierCurveTo(hx - 48, hy - 48, hx - 18, hy - 70, hx + 6, hy - 68);
          ctx.bezierCurveTo(hx + 38, hy - 66, hx + 48, hy - 38, hx + 44, hy + 10);
          ctx.quadraticCurveTo(hx + 34, hy - 22, hx + 6, hy - 34);
          ctx.quadraticCurveTo(hx - 24, hy - 26, hx - 36, hy + 4);
        } else {
          // Male sculpted hair crown + connected sideburns
          ctx.moveTo(hx - 44, hy + 4);
          ctx.lineTo(hx - 47, hy - 22);
          ctx.bezierCurveTo(hx - 50, hy - 64, hx - 18, hy - 74, hx + 10, hy - 72);
          ctx.bezierCurveTo(hx + 42, hy - 70, hx + 50, hy - 44, hx + 45, hy - 16);
          ctx.lineTo(hx + 42, hy + 2);
          ctx.lineTo(hx + 36, hy - 18);
          ctx.quadraticCurveTo(hx + 20, hy - 36, hx - 10, hy - 34);
          ctx.quadraticCurveTo(hx - 32, hy - 32, hx - 37, hy - 16);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Jawline & Outer Head Contours
      if (isFemale) {
        drawGraphiteBezier(ctx, hx - 37, hy - 10, hx - 36, hy + 18, hx - 24, hy + 44, hx, hy + 52, { passes: 3, width: 1.9, alpha: 0.78, jitter: 1.1, steps: 6, rng });
        drawGraphiteBezier(ctx, hx, hy + 52, hx + 24, hy + 44, hx + 36, hy + 18, hx + 37, hy - 10, { passes: 3, width: 1.9, alpha: 0.78, jitter: 1.1, steps: 6, rng });
      } else {
        drawGraphiteBezier(ctx, hx - 41, hy - 10, hx - 42, hy + 18, hx - 34, hy + 44, hx - 15, hy + 54, { passes: 3, width: 2.1, alpha: 0.80, jitter: 1.3, steps: 6, rng });
        drawGraphiteBezier(ctx, hx - 15, hy + 54, hx - 5, hy + 58, hx + 5, hy + 58, hx + 15, hy + 54, { passes: 3, width: 2.1, alpha: 0.80, jitter: 1.2, steps: 4, rng });
        drawGraphiteBezier(ctx, hx + 15, hy + 54, hx + 34, hy + 44, hx + 42, hy + 18, hx + 41, hy - 10, { passes: 3, width: 2.1, alpha: 0.80, jitter: 1.3, steps: 6, rng });
      }

      if (!arch.bald) {
        drawGraphiteBezier(ctx, hx - 46, hy - 16, hx - 48, hy - 64, hx - 12, hy - 72, hx + 14, hy - 70, { passes: 3, width: 2.1, alpha: 0.80, jitter: 1.3, steps: 6, rng });
        drawGraphiteBezier(ctx, hx + 14, hy - 70, hx + 44, hy - 66, hx + 50, hy - 40, hx + 44, hy - 14, { passes: 3, width: 2.1, alpha: 0.80, jitter: 1.3, steps: 6, rng });
        for (let i = 0; i < 14; i++) {
          const ox = (rng() - 0.5) * 40, oy = (rng() - 0.5) * 14;
          drawGraphiteBezier(ctx, hx - 34 + ox * 0.4, hy - 32 + oy, hx - 10 + ox, hy - 60 + oy, hx + 16 + ox, hy - 58 + oy, hx + 36 + ox * 0.4, hy - 32 + oy, { passes: 2, width: 1.2, alpha: 0.48, jitter: 1.2, steps: 5, rng, color: colors.hairInk });
        }
      } else {
        drawGraphiteBezier(ctx, hx - 42, hy - 18, hx - 46, hy - 54, hx - 14, hy - 66, hx + 14, hy - 66, { passes: 3, width: 2.0, alpha: 0.78, steps: 6, rng });
        drawGraphiteBezier(ctx, hx + 14, hy - 66, hx + 46, hy - 54, hx + 44, hy - 26, hx + 42, hy - 18, { passes: 3, width: 2.0, alpha: 0.78, steps: 6, rng });
      }

      // Clean back-of-head rendering (subtle textured strands + visible ears, NEVER a flat black blob!)
      if (isBack) {
        drawGraphiteHatching(ctx, hx, hy - 6, 36, 40, 0.14, 18, { rng, alpha: 0.22, width: 1.1, color: colors.hairInk });
        return;
      }

      const shiftX = cView === 'front-right' ? 10 : 0;

      // Groomed Beard Wash (Male only!)
      if (arch.beard && !isFemale) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = this.colorProgress > 0.35 ? 'rgba(90, 59, 38, 0.24)' : 'rgba(42, 42, 48, 0.16)';
        ctx.beginPath();
        ctx.moveTo(hx - 37, hy + 16);
        ctx.quadraticCurveTo(hx - 32, hy + 48, hx, hy + 56);
        ctx.quadraticCurveTo(hx + 32, hy + 48, hx + 37, hy + 16);
        ctx.quadraticCurveTo(hx + 22, hy + 34, hx, hy + 34);
        ctx.quadraticCurveTo(hx - 22, hy + 34, hx - 37, hy + 16);
        ctx.fill();
        ctx.restore();
        drawGraphiteBezier(ctx, hx - 14 + shiftX, hy + 33, hx - 4 + shiftX, hy + 30, hx + 4 + shiftX, hy + 30, hx + 14 + shiftX, hy + 33, { passes: 2, width: 2.2, alpha: 0.48, jitter: 1.0, steps: 5, rng, color: colors.hairInk });
      }

      // === REUSABLE EXPRESSION TEMPLATES + ANIME/SKETCH VFX ===
      const expr = this.expression || 'neutral';
      const tAnim = this.actionTime || 0;

      // Red face blush for angry_vein & angry_steam!
      if (expr === 'angry_vein' || expr === 'angry_steam') {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = expr === 'angry_steam' ? 'rgba(225, 62, 52, 0.42)' : 'rgba(220, 72, 62, 0.26)';
        ctx.beginPath(); ctx.ellipse(hx, hy - 2, isFemale ? 35 : 40, 48, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Expressive Brows
      const browLift = (expr === 'shock' || this.eyeState === 'wide') ? -7 : (expr === 'excited' ? -4 : (expr === 'sad' ? 2 : (this.eyeState === 'squint' ? 3 : 0)));
      const browW = isFemale ? 1.5 : 2.3;
      const browArch = isFemale ? -16 : -13;
      if (expr === 'angry_vein' || expr === 'angry_steam') {
        // Sharp furrowed V-brows!
        drawGraphiteBezier(ctx, hx - 26 + shiftX, hy - 14, hx - 16 + shiftX, hy - 10, hx - 9 + shiftX, hy - 6, hx - 3 + shiftX, hy - 3, { passes: 3, width: browW + 0.7, alpha: 0.88, steps: 4, rng, color: colors.hairInk });
        drawGraphiteBezier(ctx, hx + 6 + shiftX, hy - 3, hx + 13 + shiftX, hy - 6, hx + 20 + shiftX, hy - 10, hx + 29 + shiftX, hy - 14, { passes: 3, width: browW + 0.7, alpha: 0.88, steps: 4, rng, color: colors.hairInk });
      } else if (expr === 'sad' || expr === 'worried') {
        // Drooping worried inner-raised brows
        drawGraphiteBezier(ctx, hx - 26 + shiftX, hy - 6, hx - 17 + shiftX, hy - 11, hx - 10 + shiftX, hy - 15, hx - 4 + shiftX, hy - 16, { passes: 3, width: browW, alpha: 0.82, steps: 4, rng, color: colors.hairInk });
        drawGraphiteBezier(ctx, hx + 7 + shiftX, hy - 16, hx + 14 + shiftX, hy - 15, hx + 21 + shiftX, hy - 11, hx + 28 + shiftX, hy - 6, { passes: 3, width: browW, alpha: 0.82, steps: 4, rng, color: colors.hairInk });
      } else if (expr === 'confused') {
        // One arched questioning brow, one low squinting brow
        drawGraphiteBezier(ctx, hx - 25 + shiftX, hy - 8, hx - 17 + shiftX, hy - 20, hx - 10 + shiftX, hy - 20, hx - 4 + shiftX, hy - 11, { passes: 3, width: browW, alpha: 0.85, steps: 4, rng, color: colors.hairInk });
        drawGraphiteBezier(ctx, hx + 7 + shiftX, hy - 6, hx + 15 + shiftX, hy - 8, hx + 22 + shiftX, hy - 8, hx + 28 + shiftX, hy - 5, { passes: 3, width: browW, alpha: 0.85, steps: 4, rng, color: colors.hairInk });
      } else if (expr === 'focused') {
        // Determined low angled brows
        drawGraphiteBezier(ctx, hx - 25 + shiftX, hy - 11, hx - 15 + shiftX, hy - 8, hx - 9 + shiftX, hy - 6, hx - 3 + shiftX, hy - 5, { passes: 3, width: browW + 0.4, alpha: 0.86, steps: 4, rng, color: colors.hairInk });
        drawGraphiteBezier(ctx, hx + 6 + shiftX, hy - 5, hx + 13 + shiftX, hy - 6, hx + 20 + shiftX, hy - 8, hx + 28 + shiftX, hy - 11, { passes: 3, width: browW + 0.4, alpha: 0.86, steps: 4, rng, color: colors.hairInk });
      } else if (expr === 'dizzy') {
        // Spinning spiral eyes (@ @)
        [hx - 15 + shiftX, hx + 17 + shiftX].forEach((cx) => {
          ctx.save(); ctx.strokeStyle = '#18181e'; ctx.lineWidth = 2.0;
          ctx.beginPath();
          for (let a = 0; a < Math.PI * 4.5; a += 0.35) {
            const r = a * 0.62;
            const px = cx + Math.cos(a + tAnim * 6) * r, py = hy + 2 + Math.sin(a + tAnim * 6) * r;
            if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke(); ctx.restore();
        });
      } else if (expr === 'terrified') {
        // Trembling wide-open terrified eyes with tiny shivering pupils!
        const shv = Math.sin(tAnim * 28) * 1.5;
        ctx.save(); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#18181e'; ctx.lineWidth = 2.1;
        ctx.beginPath(); ctx.ellipse(hx - 15 + shiftX, hy + 2, 10, 11.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(hx + 17 + shiftX, hy + 2, 9.5, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#18181e';
        ctx.beginPath(); ctx.arc(hx - 15 + shiftX + shv, hy + 2, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(hx + 17 + shiftX - shv, hy + 2, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (expr === 'laughing') {
        // Joyful closed > < laughing eyes!
        drawGraphiteBezier(ctx, hx - 22 + shiftX, hy - 2, hx - 14 + shiftX, hy + 3, hx - 14 + shiftX, hy + 3, hx - 22 + shiftX, hy + 8, { passes: 3, width: 2.2, alpha: 0.88, steps: 4, rng });
        drawGraphiteBezier(ctx, hx + 25 + shiftX, hy - 2, hx + 17 + shiftX, hy + 3, hx + 17 + shiftX, hy + 3, hx + 25 + shiftX, hy + 8, { passes: 3, width: 2.2, alpha: 0.88, steps: 4, rng });

      } else if (expr === 'crying_hard') {
        // Squeezed-shut > < eyes!
        drawGraphiteBezier(ctx, hx - 22 + shiftX, hy - 3, hx - 14 + shiftX, hy + 2, hx - 14 + shiftX, hy + 2, hx - 22 + shiftX, hy + 7, { passes: 3, width: 2.2, alpha: 0.88, steps: 4, rng });
        drawGraphiteBezier(ctx, hx + 25 + shiftX, hy - 3, hx + 17 + shiftX, hy + 2, hx + 17 + shiftX, hy + 2, hx + 25 + shiftX, hy + 7, { passes: 3, width: 2.2, alpha: 0.88, steps: 4, rng });
      } else if (expr === 'asleep') {
        // Peaceful sleeping closed eyes (gentle downward arcs)
        drawGraphiteBezier(ctx, hx - 23 + shiftX, hy + 2, hx - 16 + shiftX, hy + 8, hx - 10 + shiftX, hy + 8, hx - 5 + shiftX, hy + 2, { passes: 3, width: 2.0, alpha: 0.85, steps: 5, rng });
        drawGraphiteBezier(ctx, hx + 8 + shiftX, hy + 2, hx + 15 + shiftX, hy + 8, hx + 21 + shiftX, hy + 8, hx + 26 + shiftX, hy + 2, { passes: 3, width: 2.0, alpha: 0.85, steps: 5, rng });
      } else if (expr === 'sleepy') {
        // Low relaxed flat tired brows
        drawGraphiteBezier(ctx, hx - 25 + shiftX, hy - 5, hx - 16 + shiftX, hy - 7, hx - 10 + shiftX, hy - 7, hx - 4 + shiftX, hy - 5, { passes: 2, width: browW, alpha: 0.72, steps: 4, rng, color: colors.hairInk });
        drawGraphiteBezier(ctx, hx + 7 + shiftX, hy - 5, hx + 15 + shiftX, hy - 7, hx + 22 + shiftX, hy - 7, hx + 28 + shiftX, hy - 5, { passes: 2, width: browW, alpha: 0.72, steps: 4, rng, color: colors.hairInk });
      } else {
        drawGraphiteBezier(ctx, hx - 25 + shiftX, hy - 10 + browLift, hx - 17 + shiftX, hy + browArch + browLift, hx - 10 + shiftX, hy + browArch + 1 + browLift, hx - 4 + shiftX, hy - 10 + browLift, { passes: 3, width: browW, alpha: 0.80, jitter: 0.9, steps: 5, rng, color: colors.hairInk });
        drawGraphiteBezier(ctx, hx + 7 + shiftX, hy - 10 + browLift, hx + 15 + shiftX, hy + browArch + 1 + browLift, hx + 22 + shiftX, hy + browArch + browLift, hx + 28 + shiftX, hy - 10 + browLift, { passes: 3, width: browW, alpha: 0.80, jitter: 0.9, steps: 5, rng, color: colors.hairInk });
      }

      // Expressive Eyes
      if (expr === 'happy' || expr === 'relieved') {
        // Warm joyful curved smiling eyes (^ ^)
        drawGraphiteBezier(ctx, hx - 24 + shiftX, hy + 4, hx - 18 + shiftX, hy - 6, hx - 10 + shiftX, hy - 6, hx - 5 + shiftX, hy + 4, { passes: 3, width: 2.2, alpha: 0.86, steps: 5, rng });
        drawGraphiteBezier(ctx, hx + 8 + shiftX, hy + 4, hx + 14 + shiftX, hy - 6, hx + 22 + shiftX, hy - 6, hx + 27 + shiftX, hy + 4, { passes: 3, width: 2.2, alpha: 0.86, steps: 5, rng });
      } else if (expr === 'sleepy') {
        // Heavy half-closed droopy eyelids + tired under-eye lines
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(hx - 14.5 + shiftX, hy + 4, 7.0, 3.0, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(hx + 17.5 + shiftX, hy + 4, 6.8, 3.0, 0, 0, Math.PI * 2); ctx.fill();
        const gOff = (this.gazeX || 0) * 3.5;
        ctx.fillStyle = '#18181e';
        ctx.beginPath(); ctx.arc(hx - 14.5 + shiftX + gOff, hy + 4.5, 2.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(hx + 17.5 + shiftX + gOff, hy + 4.5, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        drawGraphiteBezier(ctx, hx - 24 + shiftX, hy + 2, hx - 15 + shiftX, hy + 2, hx - 10 + shiftX, hy + 2, hx - 5 + shiftX, hy + 2, { passes: 3, width: 2.3, alpha: 0.86, steps: 4, rng });
        drawGraphiteBezier(ctx, hx + 8 + shiftX, hy + 2, hx + 15 + shiftX, hy + 2, hx + 22 + shiftX, hy + 2, hx + 27 + shiftX, hy + 2, { passes: 3, width: 2.3, alpha: 0.86, steps: 4, rng });
        drawGraphiteBezier(ctx, hx - 21 + shiftX, hy + 10, hx - 15 + shiftX, hy + 12, hx - 10 + shiftX, hy + 12, hx - 7 + shiftX, hy + 10, { passes: 2, width: 1.2, alpha: 0.55, steps: 3, rng });
        drawGraphiteBezier(ctx, hx + 10 + shiftX, hy + 10, hx + 16 + shiftX, hy + 12, hx + 21 + shiftX, hy + 12, hx + 24 + shiftX, hy + 10, { passes: 2, width: 1.2, alpha: 0.55, steps: 3, rng });
      } else if (expr === 'dizzy') {
        // Orbiting little stars around head!
        ctx.fillStyle = '#f2c14e'; ctx.strokeStyle = '#18181f'; ctx.lineWidth = 1.4;
        for (let si = 0; si < 3; si++) {
          const ang = tAnim * 4.5 + (si * Math.PI * 2) / 3;
          const sx = hx + Math.cos(ang) * 48, sy = hy - 44 + Math.sin(ang) * 11;
          ctx.beginPath(); ctx.arc(sx, sy, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      } else if (expr === 'crying_hard') {
        // Twin waterfall tear streams!
        ctx.fillStyle = 'rgba(78, 178, 240, 0.78)';
        ctx.fillRect(hx - 21 + shiftX, hy + 8, 9, 46 + Math.sin(tAnim * 12) * 5);
        ctx.fillRect(hx + 14 + shiftX, hy + 8, 9, 46 + Math.cos(tAnim * 12) * 5);
      } else if (expr === 'terrified') {
        // Pale vertical gloom lines on upper forehead
        ctx.strokeStyle = 'rgba(60, 92, 138, 0.55)'; ctx.lineWidth = 2.0;
        for (let gi = -2; gi <= 2; gi++) {
          ctx.beginPath(); ctx.moveTo(hx + gi * 10 + shiftX, hy - 36); ctx.lineTo(hx + gi * 10 + shiftX, hy - 18); ctx.stroke();
        }
      } else if (expr === 'awkward') {
        // Big comic awkward sweat drop
        ctx.fillStyle = 'rgba(110, 188, 240, 0.88)'; ctx.strokeStyle = '#1d4e78'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(hx + 34, hy - 22); ctx.quadraticCurveTo(hx + 42, hy - 6, hx + 34, hy + 2); ctx.quadraticCurveTo(hx + 26, hy - 6, hx + 34, hy - 22); ctx.fill(); ctx.stroke();
      } else if (expr === 'embarrassed') {
        // Wide rosy blush band
        ctx.fillStyle = 'rgba(232, 108, 108, 0.36)';
        ctx.beginPath(); ctx.roundRect(hx - 32 + shiftX, hy + 11, 66, 13, 6); ctx.fill();
      } else if (expr === 'worried') {
        // Single nervous sweat drop on temple
        const sw = (tAnim * 22) % 16;
        ctx.fillStyle = 'rgba(110, 188, 240, 0.88)';
        ctx.strokeStyle = '#1d4e78'; ctx.lineWidth = 1.6;
        const sx = hx + 34 + shiftX, sy = hy - 14 + sw;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 9);
        ctx.quadraticCurveTo(sx + 6, sy + 2, sx, sy + 8);
        ctx.quadraticCurveTo(sx - 6, sy + 2, sx, sy - 9);
        ctx.fill(); ctx.stroke();
      } else if (expr === 'confused') {
        // Floating hand-drawn question mark beside head
        ctx.fillStyle = '#18181f';
        ctx.font = '900 32px "Comic Sans MS", "Chalkboard SE", cursive, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('?', hx + 56, hy - 22 + Math.sin(tAnim * 4.2) * 4);
      } else if (expr === 'shock') {
        // Wide white-ringed shock eyes with tiny pinprick pupils!
        ctx.save();
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#18181e'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(hx - 15 + shiftX, hy + 2, 9.5, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(hx + 17 + shiftX, hy + 2, 9.0, 10.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#18181e';
        ctx.beginPath(); ctx.arc(hx - 15 + shiftX, hy + 2, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(hx + 17 + shiftX, hy + 2, 2.1, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (this.eyeState === 'blink' && expr !== 'confused') {
        drawGraphiteBezier(ctx, hx - 24 + shiftX, hy + 2, hx - 15 + shiftX, hy + 6, hx - 10 + shiftX, hy + 6, hx - 5 + shiftX, hy + 2, { passes: 3, width: 1.8, alpha: 0.80, steps: 5, rng });
        drawGraphiteBezier(ctx, hx + 8 + shiftX, hy + 2, hx + 15 + shiftX, hy + 6, hx + 22 + shiftX, hy + 6, hx + 27 + shiftX, hy + 2, { passes: 3, width: 1.8, alpha: 0.80, steps: 5, rng });
      } else {
        const openH = this.eyeState === 'wide' ? 7.5 : (expr === 'excited' ? 6.8 : (isFemale ? 5.6 : 4.6));
        drawGraphiteBezier(ctx, hx - 24 + shiftX, hy + 2, hx - 16 + shiftX, hy + 2 - openH, hx - 10 + shiftX, hy + 2 - openH, hx - 5 + shiftX, hy + 2, { passes: 3, width: isFemale ? 2.1 : 1.9, alpha: 0.84, steps: 5, rng });
        drawGraphiteBezier(ctx, hx + 8 + shiftX, hy + 2, hx + 15 + shiftX, hy + 2 - openH, hx + 22 + shiftX, hy + 2 - openH, hx + 27 + shiftX, hy + 2, { passes: 3, width: isFemale ? 2.1 : 1.9, alpha: 0.84, steps: 5, rng });
        if (isFemale) {
          drawGraphiteBezier(ctx, hx - 24 + shiftX, hy + 2, hx - 27 + shiftX, hy - 1, hx - 28 + shiftX, hy - 2, hx - 29 + shiftX, hy - 3, { passes: 2, width: 1.4, alpha: 0.78, steps: 3, rng });
          drawGraphiteBezier(ctx, hx + 27 + shiftX, hy + 2, hx + 30 + shiftX, hy - 1, hx + 31 + shiftX, hy - 2, hx + 32 + shiftX, hy - 3, { passes: 2, width: 1.4, alpha: 0.78, steps: 3, rng });
        }
        const gOff = (this.gazeX || 0) * 5.2;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(hx - 14.5 + shiftX, hy + 2, 7.2, Math.max(3.6, openH * 0.72), 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(hx + 17.5 + shiftX, hy + 2, 7.0, Math.max(3.6, openH * 0.72), 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#18181e';
        ctx.beginPath(); ctx.arc(hx - 14.5 + shiftX + gOff, hy + 2, isFemale ? 3.3 : 3.0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(hx + 17.5 + shiftX + gOff, hy + 2, isFemale ? 3.1 : 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(hx - 13.4 + shiftX + gOff, hy + 0.7, 1.05, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(hx + 18.6 + shiftX + gOff, hy + 0.7, 1.0, 0, Math.PI * 2); ctx.fill();
      }

      // Nose
      if (isFemale) {
        drawGraphiteBezier(ctx, hx + shiftX, hy + 2, hx + shiftX + 1.5, hy + 13, hx + shiftX + 3, hy + 18, hx + shiftX + 1.5, hy + 21, { passes: 2, width: 1.2, alpha: 0.56, steps: 4, rng });
        drawGraphiteBezier(ctx, hx - 4 + shiftX, hy + 22, hx + shiftX, hy + 25, hx + 5 + shiftX, hy + 25, hx + 7 + shiftX, hy + 21, { passes: 2, width: 1.3, alpha: 0.62, steps: 4, rng });
      } else {
        drawGraphiteBezier(ctx, hx + shiftX, hy - 3, hx + shiftX + 2, hy + 12, hx + shiftX + 4, hy + 19, hx + shiftX + 2, hy + 24, { passes: 3, width: 1.5, alpha: 0.68, steps: 5, rng });
        drawGraphiteBezier(ctx, hx - 6 + shiftX, hy + 24, hx + shiftX, hy + 29, hx + 8 + shiftX, hy + 29, hx + 11 + shiftX, hy + 23, { passes: 3, width: 1.7, alpha: 0.72, steps: 5, rng });
      }

      // Zelva-style warm cheek blush / freckle warmth + optional glasses & bold mustache
      if (this.colorProgress > 0.25) {
        ctx.save();
        ctx.fillStyle = 'rgba(224, 112, 92, 0.26)';
        ctx.beginPath(); ctx.ellipse(hx - 24 + shiftX, hy + 18, 12, 7.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(hx + 26 + shiftX, hy + 18, 12, 7.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      if (arch && arch.glasses) {
        ctx.save();
        ctx.strokeStyle = '#18181f'; ctx.lineWidth = 3.2;
        ctx.fillStyle = this.colorProgress > 0.25 ? 'rgba(255, 226, 178, 0.22)' : 'rgba(240, 240, 244, 0.18)';
        ctx.beginPath(); ctx.roundRect(hx - 30 + shiftX, hy - 9, 26, 20, 5); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(hx + 4 + shiftX, hy - 9, 26, 20, 5); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(hx - 4 + shiftX, hy + 1); ctx.lineTo(hx + 4 + shiftX, hy + 1); ctx.stroke();
        ctx.restore();
      }
      if (arch && arch.mustache) {
        ctx.save();
        ctx.fillStyle = this.colorProgress > 0.25 ? '#6e4d34' : '#3a3836';
        ctx.strokeStyle = '#14141a'; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(hx - 18 + shiftX, hy + 34);
        ctx.quadraticCurveTo(hx + shiftX, hy + 23, hx + 18 + shiftX, hy + 34);
        ctx.quadraticCurveTo(hx + shiftX, hy + 37, hx - 18 + shiftX, hy + 34);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      // Expressive Mouth
      const mx = hx + shiftX * 0.9;
      const my = hy + (isFemale ? 35 : 39);
      if (expr === 'shock') {
        // Iconic ":O" shocked jaw-drop mouth!
        ctx.save();
        ctx.fillStyle = '#2a181c'; ctx.strokeStyle = '#18181e'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(mx, my + 2, 11.5, 14.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#c45e66';
        ctx.beginPath(); ctx.ellipse(mx, my + 10, 6.5, 4.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (expr === 'happy') {
        ctx.save();
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#18181e'; ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(mx - 15, my - 2);
        ctx.quadraticCurveTo(mx, my + 15, mx + 15, my - 2);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (expr === 'excited') {
        ctx.save();
        ctx.fillStyle = '#2a181c'; ctx.strokeStyle = '#18181e'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(mx, my + 2, 13, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(mx - 9, my - 3); ctx.quadraticCurveTo(mx, my - 6, mx + 9, my - 3); ctx.lineTo(mx + 7, my + 2); ctx.lineTo(mx - 7, my + 2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#dc7480';
        ctx.beginPath(); ctx.ellipse(mx, my + 7, 4.5, 2.4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else if (expr === 'sad' || expr === 'worried') {
        drawGraphiteBezier(ctx, mx - 12, my + 5, mx - 4, my - 4, mx + 4, my - 4, mx + 12, my + 5, { passes: 3, width: 1.9, alpha: 0.82, steps: 5, rng });
      } else if (expr === 'sleepy') {
        // Tired little yawn oval
        ctx.save();
        ctx.fillStyle = '#3a2428'; ctx.strokeStyle = '#18181e'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.ellipse(mx, my + 2, 7.5, 9.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (expr === 'confused') {
        // Crooked questioning mouth
        drawGraphiteBezier(ctx, mx - 11, my + 3, mx - 3, my - 3, mx + 4, my + 4, mx + 12, my - 2, { passes: 3, width: 2.0, alpha: 0.84, steps: 5, rng });
      } else if (expr === 'smug') {
        // Confident asymmetrical smirk
        drawGraphiteBezier(ctx, mx - 10, my + 2, mx + 2, my + 4, mx + 10, my - 2, mx + 15, my - 7, { passes: 3, width: 2.0, alpha: 0.86, steps: 5, rng });
      } else if (expr === 'dizzy' || expr === 'embarrassed') {
        // Wobbly wavy mouth
        drawGraphiteBezier(ctx, mx - 12, my + 2, mx - 4, my - 4, mx + 4, my + 6, mx + 12, my - 1, { passes: 3, width: 1.9, alpha: 0.84, steps: 5, rng });
      } else if (expr === 'terrified') {
        // Wide jagged screaming/terrified mouth
        ctx.save(); ctx.fillStyle = '#2a161a'; ctx.strokeStyle = '#18181e'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(mx - 14, my - 5, 28, 16, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.fillRect(mx - 11, my - 3, 22, 4);
        ctx.restore();
      } else if (expr === 'laughing') {
        // Big open D-shaped laughing mouth
        ctx.save(); ctx.fillStyle = '#3a1c20'; ctx.strokeStyle = '#18181e'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(mx - 16, my - 3); ctx.quadraticCurveTo(mx, my + 20, mx + 16, my - 3); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (expr === 'determined') {
        // Confident tight grin
        drawGraphiteBezier(ctx, mx - 12, my + 1, mx - 3, my + 4, mx + 5, my + 4, mx + 13, my - 2, { passes: 3, width: 2.2, alpha: 0.88, steps: 5, rng });
      } else if (expr === 'awkward') {
        // Tight flat awkward mouth
        drawGraphiteBezier(ctx, mx - 10, my + 2, mx - 3, my + 1, mx + 3, my + 3, mx + 10, my + 2, { passes: 3, width: 1.9, alpha: 0.84, steps: 4, rng });
      } else if (expr === 'crying_hard') {
        // Wide trembling wail mouth
        ctx.save(); ctx.fillStyle = '#361c20'; ctx.strokeStyle = '#18181e'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(mx, my + 3, 13, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      } else if (expr === 'relieved') {
        // Gentle relaxed smile
        drawGraphiteBezier(ctx, mx - 12, my - 1, mx - 4, my + 8, mx + 4, my + 8, mx + 12, my - 1, { passes: 3, width: 2.0, alpha: 0.84, steps: 5, rng });
      } else if (expr === 'focused') {
        // Firm determined flat line
        drawGraphiteBezier(ctx, mx - 11, my + 1, mx - 3, my, mx + 4, my, mx + 11, my - 1, { passes: 3, width: 2.1, alpha: 0.86, steps: 4, rng });
      } else if (expr === 'angry_vein' || expr === 'angry_steam') {
        ctx.save();
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#18181e'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(mx - 14, my - 4, 28, 12, 4); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(mx - 14, my + 2); ctx.lineTo(mx + 14, my + 2); ctx.stroke();
        ctx.restore();
      } else {
        if (isFemale && this.colorProgress > 0.25) {
          ctx.save(); ctx.fillStyle = 'rgba(196, 102, 108, 0.55)';
          ctx.beginPath(); ctx.ellipse(mx, my + 1, 10, 4.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
        if (this.mouthState === 'closed') {
          drawGraphiteBezier(ctx, mx - 11, my, mx - 4, my + 2, mx + 4, my + 2, mx + 11, my - 1, { passes: 3, width: 1.7, alpha: 0.78, steps: 5, rng });
        } else if (this.mouthState === 'talk') {
          drawGraphiteBezier(ctx, mx - 12, my - 1, mx, my - 4, mx, my - 4, mx + 12, my - 1, { passes: 3, width: 1.7, alpha: 0.78, steps: 5, rng });
          drawGraphiteBezier(ctx, mx - 10, my, mx, my + 7, mx, my + 7, mx + 10, my, { passes: 3, width: 1.6, alpha: 0.74, steps: 5, rng });
        } else if (this.mouthState === 'open') {
          drawGraphiteBezier(ctx, mx - 13, my - 2, mx, my - 5, mx, my - 5, mx + 13, my - 2, { passes: 3, width: 1.8, alpha: 0.80, steps: 5, rng });
          drawGraphiteBezier(ctx, mx - 12, my - 1, mx, my + 12, mx, my + 12, mx + 12, my - 1, { passes: 3, width: 1.8, alpha: 0.80, steps: 5, rng });
        } else {
          drawGraphiteBezier(ctx, mx - 6, my - 3, mx + 7, my - 3, mx + 7, my + 8, mx - 6, my + 8, { passes: 3, width: 1.7, alpha: 0.78, steps: 5, rng });
        }
      }

      // === SIGNATURE ANIME/SKETCH EXPRESSION VFX OVERLAYS ===
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      if (expr === 'sad') {
        // Animated falling blue teardrops rolling down cheeks!
        const drop1 = (tAnim * 38) % 34;
        const drop2 = ((tAnim * 38) + 17) % 34;
        ctx.fillStyle = 'rgba(78, 168, 232, 0.88)';
        ctx.strokeStyle = 'rgba(30, 88, 142, 0.8)'; ctx.lineWidth = 1.4;
        [[hx - 17 + shiftX, hy + 10 + drop1], [hx + 18 + shiftX, hy + 10 + drop2]].forEach(([tx, ty]) => {
          ctx.beginPath();
          ctx.moveTo(tx, ty - 7);
          ctx.quadraticCurveTo(tx + 5, ty + 2, tx, ty + 6);
          ctx.quadraticCurveTo(tx - 5, ty + 2, tx, ty - 7);
          ctx.fill(); ctx.stroke();
        });
      } else if (expr === 'shock') {
        // Radial comic shock lines bursting around head + sweat drop!
        ctx.strokeStyle = 'rgba(28, 28, 36, 0.85)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        for (let i = 0; i < 7; i++) {
          const a = -Math.PI * 0.92 + (i / 6) * Math.PI * 0.84;
          const r0 = 62 + Math.sin(tAnim * 18 + i) * 3;
          const r1 = r0 + 22;
          ctx.beginPath();
          ctx.moveTo(hx + Math.cos(a) * r0, hy - 12 + Math.sin(a) * r0);
          ctx.lineTo(hx + Math.cos(a) * r1, hy - 12 + Math.sin(a) * r1);
          ctx.stroke();
        }
      } else if (expr === 'angry_vein') {
        // Classic pulsing anime red "#" cross-vein popmark on temple!
        const vx = hx + 28, vy = hy - 34;
        const sc = 1.0 + Math.sin(tAnim * 14) * 0.14;
        ctx.translate(vx, vy); ctx.scale(sc, sc);
        ctx.strokeStyle = '#d92626'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => {
          ctx.beginPath();
          ctx.moveTo(sx * 11, sy * 3);
          ctx.quadraticCurveTo(sx * 3, sy * 3, sx * 3, sy * 11);
          ctx.stroke();
        });
      } else if (expr === 'angry_steam') {
        // Twin animated white steam puffs shooting out from BOTH ears!
        const puff = (tAnim * 2.6) % 1.0;
        ctx.fillStyle = `rgba(248, 248, 252, ${(0.92 - puff * 0.65).toFixed(2)})`;
        ctx.strokeStyle = `rgba(110, 110, 125, ${(0.75 - puff * 0.55).toFixed(2)})`;
        ctx.lineWidth = 2.0;
        [-1, 1].forEach(dir => {
          const sx = hx + dir * (48 + puff * 34);
          const sy = hy - 2 - puff * 16;
          const r = 10 + puff * 12;
          ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(sx + dir * 10, sy - 6, r * 0.72, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
      } else if (expr === 'happy') {
        // Minimal floating pastel flowers & tiny sparkles around head!
        const flt = Math.sin(tAnim * 3.5) * 5;
        [[hx - 58, hy - 36 + flt, '#f48fb1'], [hx + 60, hy - 28 - flt, '#ffd54f']].forEach(([fx, fy, col]) => {
          ctx.fillStyle = col;
          for (let k = 0; k < 5; k++) {
            const a = (k / 5) * Math.PI * 2 + tAnim * 0.8;
            ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 4.2, 0, Math.PI * 2); ctx.fill();
          }
          ctx.fillStyle = '#fff59d';
          ctx.beginPath(); ctx.arc(fx, fy, 3.2, 0, Math.PI * 2); ctx.fill();
        });
      } else if (expr === 'excited') {
        // A lively, distinct sparkle burst; deterministic for the current action time.
        const pulse = 0.8 + 0.2 * Math.sin(tAnim * 8);
        ctx.strokeStyle = '#f2b632'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        [[hx - 58, hy - 36], [hx + 60, hy - 30], [hx + 48, hy + 40]].forEach(([sx, sy], i) => {
          const r = (7 + (i % 2) * 2) * pulse;
          ctx.beginPath(); ctx.moveTo(sx - r, sy); ctx.lineTo(sx + r, sy); ctx.moveTo(sx, sy - r); ctx.lineTo(sx, sy + r); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(sx - r * 0.65, sy - r * 0.65); ctx.lineTo(sx + r * 0.65, sy + r * 0.65); ctx.moveTo(sx - r * 0.65, sy + r * 0.65); ctx.lineTo(sx + r * 0.65, sy - r * 0.65); ctx.stroke();
        });
      }
      ctx.restore();
    }

    _drawAnimal(ctx, arch, colors, rng) {
      const sp = arch.species;
      const t = this.actionTime || 0;
      if (sp === 'german_shepherd') {
        const act = this.action || 'idle';
        const ink = '#1c1c22';
        const tanCol = this.colorProgress > 0.25 ? '#d49e58' : '#c6a272';
        const darkCol = this.colorProgress > 0.25 ? '#2a2523' : '#3a3735';
        const isMoving = act === 'walk' || act === 'run' || act === 'skip';
        const isBark = this.mouthState === 'talk' || act === 'shout_call' || act === 'talk_plead';
        const stride = isMoving ? Math.sin(t * 9.5) * 34 : 0;
        const bob = isMoving ? Math.abs(Math.sin(t * 9.5)) * 18 : Math.sin(t * 2.4) * 4;
        const wag = Math.sin(t * (isMoving || isBark ? 11 : 4.5)) * 22;
        const bx = 256, by = 820 - bob;

        ctx.save();
        // Contact shadow
        ctx.fillStyle = 'rgba(20,24,32,0.22)';
        ctx.beginPath(); ctx.ellipse(256, 956, 148, 22, 0, 0, Math.PI * 2); ctx.fill();
        // Bushy black-tipped tail (left rear)
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(bx - 108, by - 44);
        ctx.quadraticCurveTo(bx - 168, by - 26 + wag, bx - 196, by - 88 + wag);
        ctx.lineWidth = 28; ctx.strokeStyle = ink; ctx.stroke();
        ctx.lineWidth = 22; ctx.strokeStyle = darkCol; ctx.stroke();
        // 4 athletic legs (back pair + front pair)
        const drawLeg = (lx, ly, dx, col) => {
          ctx.fillStyle = col; ctx.strokeStyle = ink; ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(lx - 14, ly); ctx.lineTo(lx + 14, ly);
          ctx.lineTo(lx + 10 + dx, 946); ctx.lineTo(lx - 12 + dx, 946);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(lx + 4 + dx, 948, 18, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        };
        drawLeg(bx - 84, by + 18, -stride * 0.85, '#b88544');
        drawLeg(bx + 62, by + 18, stride * 0.85, '#b88544');
        // Muscular torso (tan underbody + iconic black saddle over back)
        ctx.fillStyle = tanCol; ctx.strokeStyle = ink; ctx.lineWidth = 3.0;
        ctx.beginPath(); ctx.ellipse(bx - 8, by - 20, 118, 62, -0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = darkCol;
        ctx.beginPath(); ctx.ellipse(bx - 22, by - 46, 96, 38, -0.06, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Front near legs
        drawLeg(bx - 56, by + 22, stride, tanCol);
        drawLeg(bx + 82, by + 16, -stride, tanCol);
        // Neck & Head (pointed upright triangular ears + classic German Shepherd dark snout mask!)
        const hx = bx + 116, hy = by - 96 + (isBark ? Math.sin(t * 14) * 6 : 0);
        // Thick tan neck ruff
        ctx.fillStyle = tanCol; ctx.strokeStyle = ink; ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(bx + 54, by - 58); ctx.lineTo(hx - 14, hy + 26);
        ctx.lineTo(hx + 22, hy + 36); ctx.lineTo(bx + 98, by + 12);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Tall pointed upright ears!
        [[-22, -40, -34, -108, 4, -52], [4, -44, 18, -112, 34, -48]].forEach(([x1, y1, x2, y2, x3, y3]) => {
          ctx.fillStyle = darkCol; ctx.strokeStyle = ink; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(hx + x1, hy + y1); ctx.lineTo(hx + x2, hy + y2); ctx.lineTo(hx + x3, hy + y3); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#d89b8e';
          ctx.beginPath(); ctx.moveTo(hx + x1 * 0.7 + x2 * 0.3, hy + y1 * 0.7 + y2 * 0.3); ctx.lineTo(hx + x2 * 0.85 + x3 * 0.15, hy + y2 * 0.85 + y3 * 0.15); ctx.lineTo(hx + x3 * 0.7 + x1 * 0.3, hy + y3 * 0.7 + y1 * 0.3); ctx.closePath(); ctx.fill();
        });
        // Head cranium
        ctx.fillStyle = tanCol; ctx.strokeStyle = ink; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.ellipse(hx, hy, 48, 44, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Long dark German Shepherd muzzle & black nose
        ctx.fillStyle = darkCol;
        ctx.beginPath();
        ctx.moveTo(hx + 24, hy - 14); ctx.lineTo(hx + 88, hy - 4);
        ctx.quadraticCurveTo(hx + 94, hy + 14, hx + 82, hy + 20);
        ctx.lineTo(hx + 22, hy + 22); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Black nose tip
        ctx.fillStyle = '#141418';
        ctx.beginPath(); ctx.ellipse(hx + 88, hy - 1, 9, 7, 0, 0, Math.PI * 2); ctx.fill();
        // Expressive almond eye + brow
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = ink; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(hx + 16, hy - 12, 8, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#141418';
        ctx.beginPath(); ctx.arc(hx + 18, hy - 12, 3.6, 0, Math.PI * 2); ctx.fill();
        // Barking open jaw + tongue when barking/alert
        if (isBark) {
          ctx.fillStyle = '#6e282c'; ctx.strokeStyle = ink; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(hx + 34, hy + 16); ctx.lineTo(hx + 76, hy + 20); ctx.lineTo(hx + 66, hy + 38); ctx.lineTo(hx + 30, hy + 30); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e07b84';
          ctx.beginPath(); ctx.ellipse(hx + 58, hy + 34, 12, 6, 0.25, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        return;
      }
      const act = this.action || 'idle';
      const expr = this.expression || 'neutral';
      const ink = '#1c1c22';
      const cFill = (hex) => '#' + hex.toString(16).padStart(6, '0');
      const bodyCol = this.colorProgress > 0.25 ? cFill(arch.jacketColor) : cFill(arch.jacketGraphite);
      const bellyCol = this.colorProgress > 0.25 ? cFill(arch.shirtColor) : cFill(arch.shirtGraphite);
      const accentCol = this.colorProgress > 0.25 ? cFill(arch.hairColor) : cFill(arch.hairGraphite);
      const noseCol = this.colorProgress > 0.25 ? cFill(arch.skinColor) : cFill(arch.skinGraphite);
      const footCol = this.colorProgress > 0.25 ? cFill(arch.bootColor) : cFill(arch.bootGraphite);

      const isMoving = act === 'walk' || act === 'run' || act === 'skip' || act === 'walk_groggy';
      const isJump = act === 'cheer' || act === 'celebrate_jump' || act === 'gasp_recoil';
      const isSleep = act === 'sleep_bed';
      const bob = isMoving ? Math.abs(Math.sin(t * 7.5)) * 26 : (isJump ? Math.abs(Math.sin(t * 6.5)) * 64 : Math.sin(t * 2.4) * 6);
      const sway = isMoving ? Math.sin(t * 7.5) * 12 : Math.sin(t * 2.0) * 5;
      const tailWag = Math.sin(t * (isMoving || isJump ? 11.0 : 4.2)) * 28;

      ctx.save();
      if (isSleep) {
        ctx.translate(256, 770);
        ctx.scale(1.05, 0.72);
        ctx.translate(-256, -770);
      }

      const cx = 256 + sway;
      const baseY = 930 - bob;

      // Ground contact shadow ellipse
      ctx.save();
      ctx.fillStyle = 'rgba(20, 24, 32, 0.22)';
      ctx.beginPath(); ctx.ellipse(256, 956, 118, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Animated Tail (behind body)
      ctx.save();
      ctx.strokeStyle = ink; ctx.fillStyle = bodyCol; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      if (sp === 'cat' || sp === 'fox') {
        ctx.beginPath();
        ctx.moveTo(cx + 68, baseY - 120);
        ctx.bezierCurveTo(cx + 150, baseY - 140 + tailWag, cx + 178, baseY - 270 - tailWag, cx + 132 + tailWag * 0.6, baseY - 330);
        ctx.lineWidth = sp === 'fox' ? 34 : 18; ctx.strokeStyle = ink; ctx.stroke();
        ctx.lineWidth = sp === 'fox' ? 28 : 13; ctx.strokeStyle = bodyCol; ctx.stroke();
        if (sp === 'fox') {
          ctx.fillStyle = bellyCol; ctx.beginPath(); ctx.arc(cx + 132 + tailWag * 0.6, baseY - 330, 15, 0, Math.PI * 2); ctx.fill();
        }
      } else if (sp === 'dog' || sp === 'meerkat') {
        ctx.beginPath();
        ctx.moveTo(cx + 64, baseY - 110);
        ctx.quadraticCurveTo(cx + 138, baseY - 150 + tailWag, cx + 156 + tailWag * 0.5, baseY - 220);
        ctx.lineWidth = 18; ctx.strokeStyle = ink; ctx.stroke();
        ctx.lineWidth = 12; ctx.strokeStyle = bodyCol; ctx.stroke();
      } else if (sp === 'rabbit') {
        ctx.fillStyle = bellyCol; ctx.strokeStyle = ink; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(cx + 88, baseY - 96, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();

      // Feet / Paws
      const stepL = isMoving ? Math.sin(t * 7.5) * 28 : 0;
      const stepR = -stepL;
      ctx.fillStyle = footCol; ctx.strokeStyle = ink; ctx.lineWidth = 2.8;
      if (sp === 'duck') {
        // Webbed orange duck feet
        [[-46 + stepL, 0], [46 + stepR, 0]].forEach(([ox]) => {
          ctx.beginPath();
          ctx.moveTo(cx + ox, baseY - 46);
          ctx.lineTo(cx + ox - 28, baseY + 12);
          ctx.lineTo(cx + ox + 28, baseY + 12);
          ctx.closePath(); ctx.fill(); ctx.stroke();
        });
      } else {
        // Cute sketched paws
        [[-52 + stepL, baseY - 22], [52 + stepR, baseY - 22]].forEach(([px, py]) => {
          ctx.beginPath(); ctx.ellipse(cx + px, py, 28, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
      }

      // Main Torso / Body (species-specific unmistakable silhouette!)
      ctx.fillStyle = bodyCol; ctx.strokeStyle = ink; ctx.lineWidth = 3.0;
      const bodyW = sp === 'meerkat' ? 68 : (sp === 'duck' ? 104 : 96);
      const bodyH = sp === 'meerkat' ? 195 : (sp === 'duck' ? 124 : 155);
      const bodyY = baseY - bodyH - 12;
      ctx.beginPath(); ctx.ellipse(cx, bodyY, bodyW, bodyH, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Soft belly patch
      ctx.fillStyle = bellyCol;
      ctx.beginPath(); ctx.ellipse(cx, bodyY + 16, bodyW * 0.62, bodyH * 0.74, 0, 0, Math.PI * 2); ctx.fill();
      // Fine graphite hatching on left flank (matches Character25D pencil style!)
      ctx.strokeStyle = 'rgba(28, 28, 34, 0.24)'; ctx.lineWidth = 1.4;
      for (let hi = 0; hi < 6; hi++) {
        ctx.beginPath();
        ctx.moveTo(cx - bodyW * 0.82, bodyY - 50 + hi * 20);
        ctx.lineTo(cx - bodyW * 0.45, bodyY - 36 + hi * 20);
        ctx.stroke();
      }
      // Front paws / wings
      ctx.fillStyle = bodyCol; ctx.strokeStyle = ink; ctx.lineWidth = 2.6;
      if (sp === 'duck') {
        const flap = (isMoving || isJump) ? Math.sin(t * 14) * 28 : Math.sin(t * 2.5) * 6;
        ctx.beginPath(); ctx.ellipse(cx - 98, bodyY - 12 - flap * 0.4, 34, 58, 0.35 + flap * 0.01, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(cx + 98, bodyY - 12 - flap * 0.4, 34, 58, -0.35 - flap * 0.01, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (sp === 'meerkat') {
        // Classic upright tucked lookout paws
        ctx.beginPath(); ctx.ellipse(cx - 42, bodyY - 46, 18, 34, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(cx + 42, bodyY - 46, 18, 34, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {
        const pawLift = act === 'talk_plead' || act === 'wave_hello' ? -45 + Math.sin(t * 8) * 16 : 0;
        ctx.beginPath(); ctx.ellipse(cx - 56, bodyY + 18, 22, 46, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(cx + 56, bodyY + 18 + pawLift, 22, 46, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      // Head with elastic squash-and-stretch expression pop!
      const headX = cx;
      const headY = bodyY - bodyH - (sp === 'meerkat' ? 44 : 52);
      const popAge = this._exprPopTime !== undefined ? (t - this._exprPopTime) : 99;
      ctx.save();
      if (popAge >= 0 && popAge < 0.30) {
        let sx = 1, sy = 1;
        if (popAge < 0.09) { const u = popAge / 0.09; sy = lerp(1.0, 0.80, u); sx = lerp(1.0, 1.18, u); }
        else if (popAge < 0.19) { const u = (popAge - 0.09) / 0.10; sy = lerp(0.80, 1.22, u); sx = lerp(1.18, 0.86, u); }
        else { const u = (popAge - 0.19) / 0.11; sy = lerp(1.22, 1.0, u); sx = lerp(0.86, 1.0, u); }
        ctx.translate(headX, headY + 60); ctx.scale(sx, sy); ctx.translate(-headX, -(headY + 60));
      }

      // Ears (species-defining silhouettes!)
      ctx.fillStyle = bodyCol; ctx.strokeStyle = ink; ctx.lineWidth = 3.0;
      if (sp === 'cat' || sp === 'fox') {
        const earH = sp === 'fox' ? 105 : 78;
        [[-1, -1], [1, 1]].forEach(([s]) => {
          ctx.beginPath();
          ctx.moveTo(headX + s * 32, headY - 52);
          ctx.lineTo(headX + s * 86, headY - 58 - earH);
          ctx.lineTo(headX + s * 96, headY - 12);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = sp === 'fox' ? accentCol : noseCol;
          ctx.beginPath();
          ctx.moveTo(headX + s * 46, headY - 46);
          ctx.lineTo(headX + s * 80, headY - 44 - earH * 0.7);
          ctx.lineTo(headX + s * 84, headY - 22);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = bodyCol;
        });
      } else if (sp === 'dog') {
        // Floppy golden retriever ears
        ctx.fillStyle = accentCol;
        ctx.beginPath(); ctx.ellipse(headX - 88, headY + 8, 28, 66, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(headX + 88, headY + 8, 28, 66, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (sp === 'rabbit') {
        // Tall expressive rabbit ears
        [-1, 1].forEach(s => {
          ctx.fillStyle = bodyCol;
          ctx.beginPath(); ctx.ellipse(headX + s * 36, headY - 142, 24, 92, s * 0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = accentCol;
          ctx.beginPath(); ctx.ellipse(headX + s * 36, headY - 138, 12, 66, s * 0.14, 0, Math.PI * 2); ctx.fill();
        });
      } else if (sp === 'meerkat') {
        // Small dark rounded meerkat side ears
        ctx.fillStyle = accentCol;
        ctx.beginPath(); ctx.arc(headX - 66, headY - 18, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(headX + 66, headY - 18, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      // Head Base
      ctx.fillStyle = bodyCol; ctx.strokeStyle = ink; ctx.lineWidth = 3.2;
      const headRX = sp === 'meerkat' ? 68 : (sp === 'duck' ? 66 : 82);
      const headRY = sp === 'meerkat' ? 64 : 74;
      ctx.beginPath(); ctx.ellipse(headX, headY, headRX, headRY, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Species Face Markings
      if (sp === 'meerkat') {
        // Iconic dark meerkat eye patches!
        ctx.fillStyle = accentCol;
        ctx.beginPath(); ctx.ellipse(headX - 28, headY - 6, 22, 18, -0.15, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(headX + 28, headY - 6, 22, 18, 0.15, 0, Math.PI * 2); ctx.fill();
      } else if (sp === 'cat') {
        // Tabby forehead stripes + whiskers
        ctx.strokeStyle = accentCol; ctx.lineWidth = 4;
        [-18, 0, 18].forEach(ox => { ctx.beginPath(); ctx.moveTo(headX + ox, headY - 66); ctx.lineTo(headX + ox * 0.7, headY - 40); ctx.stroke(); });
        ctx.strokeStyle = ink; ctx.lineWidth = 2.0;
        [-1, 1].forEach(s => {
          [-6, 8, 22].forEach(oy => {
            ctx.beginPath(); ctx.moveTo(headX + s * 46, headY + oy); ctx.lineTo(headX + s * 108, headY + oy + (oy - 8) * 0.4); ctx.stroke();
          });
        });
      } else if (sp === 'fox') {
        ctx.fillStyle = bellyCol;
        ctx.beginPath(); ctx.ellipse(headX - 44, headY + 26, 36, 26, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(headX + 44, headY + 26, 36, 26, -0.2, 0, Math.PI * 2); ctx.fill();
      }

      // Expressive Eyes (supports asleep, sleepy, shock/terrified, happy, confused, normal + side gazeX!)
      const gOff = (this.gazeX || 0) * 6;
      const eY = headY - 8;
      if (expr === 'asleep') {
        ctx.strokeStyle = ink; ctx.lineWidth = 3.2;
        [-28, 28].forEach(ox => { ctx.beginPath(); ctx.arc(headX + ox, eY, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); });
      } else if (expr === 'happy' || expr === 'laughing' || expr === 'relieved') {
        ctx.strokeStyle = ink; ctx.lineWidth = 3.4;
        [-28, 28].forEach(ox => { ctx.beginPath(); ctx.arc(headX + ox, eY + 6, 13, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); });
      } else if (expr === 'shock' || expr === 'terrified') {
        [-28, 28].forEach(ox => {
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = ink; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.ellipse(headX + ox, eY, 16, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(headX + ox + gOff * 0.4, eY, 4.2, 0, Math.PI * 2); ctx.fill();
        });
      } else {
        const eyH = expr === 'sleepy' ? 6 : 12;
        [-28, 28].forEach(ox => {
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = ink; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.ellipse(headX + ox, eY, 13, eyH, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(headX + ox + gOff, eY, 5.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(headX + ox + gOff + 2, eY - 2, 2.0, 0, Math.PI * 2); ctx.fill();
        });
      }

      // Snout / Bill / Mouth (species-specific!)
      if (sp === 'duck') {
        // Bright orange flat duck bill (opens when talking or shocked!)
        const openB = (expr === 'shock' || this.mouthState === 'talk') ? 10 + Math.abs(Math.sin(t * 12)) * 8 : 0;
        ctx.fillStyle = noseCol; ctx.strokeStyle = ink; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.ellipse(headX, headY + 26 - openB * 0.3, 38, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (openB > 2) {
          ctx.fillStyle = '#6c2428';
          ctx.beginPath(); ctx.ellipse(headX, headY + 34, 24, openB * 0.65, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      } else {
        // Snout muzzle + cute triangular/oval animal nose + mouth
        ctx.fillStyle = bellyCol; ctx.strokeStyle = ink; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(headX, headY + 26, 30, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = noseCol;
        ctx.beginPath(); ctx.ellipse(headX, headY + 18, 12, 8.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = ink; ctx.lineWidth = 2.4;
        if (expr === 'shock' || expr === 'terrified') {
          ctx.fillStyle = '#4a1c20';
          ctx.beginPath(); ctx.ellipse(headX, headY + 38, 12, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (sp === 'dog' && (expr === 'happy' || expr === 'excited' || expr === 'laughing')) {
          // Happy dog tongue out!
          ctx.fillStyle = '#eb7c8a';
          ctx.beginPath(); ctx.ellipse(headX, headY + 44, 11, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(headX - 14, headY + 34); ctx.quadraticCurveTo(headX - 5, headY + 42, headX, headY + 32);
          ctx.quadraticCurveTo(headX + 5, headY + 42, headX + 14, headY + 34);
          ctx.stroke();
        }
      }

      // Expressive VFX (shock lines, ?, zzz)
      if (expr === 'shock') {
        ctx.strokeStyle = ink; ctx.lineWidth = 3.0;
        for (let k = 0; k < 6; k++) {
          const a = -Math.PI * 0.88 + (k / 5) * Math.PI * 0.76;
          ctx.beginPath();
          ctx.moveTo(headX + Math.cos(a) * 96, headY + Math.sin(a) * 96);
          ctx.lineTo(headX + Math.cos(a) * 124, headY + Math.sin(a) * 124);
          ctx.stroke();
        }
      } else if (expr === 'confused') {
        ctx.fillStyle = ink; ctx.font = '900 44px Georgia, serif'; ctx.fillText('?', headX + 86, headY - 36);
      } else if (expr === 'asleep') {
        ctx.fillStyle = ink; ctx.font = '700 32px Georgia, serif'; ctx.fillText('z z', headX + 76, headY - 46 + Math.sin(t * 2.5) * 6);
      }

      ctx.restore(); // end head pop
      ctx.restore(); // end sleep squash
    }

    _renderArticulatedFrame(boilFrame) {
      const ctx = this.liveCtx;
      const W = this.canvasW;
      const H = this.canvasH;
      ctx.clearRect(0, 0, W, H);
      const _curArch = HumanArchetypes[this.archetypeId] || HumanArchetypes.ref_guy;
      const isHorizontalSleep = this.action === 'sleep_bed' && !(_curArch && _curArch.species);
      const flipAimLeft = (this.action === 'aim_pistol' || this.action === 'aim_rifle') && this.aimDir < 0 && this.activeView === 'front';
      if (flipAimLeft) {
        ctx.save();
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
      }
      const isHorizontalSwim = false;
      const isFallAir = this.action === 'fall_air';
      const isTripRot = this.action === 'trip_fall';
      const isSlipRot = this.action === 'slip_fall';
      const isFloorLie = (this.action === 'lie_floor' || this.action === 'faint_drop') && !(_curArch && _curArch.species);
      const hasBodyRot = isHorizontalSleep || isHorizontalSwim || isFallAir || isTripRot || isSlipRot || isFloorLie;
      if (hasBodyRot) {
        ctx.save();
        if (isHorizontalSleep) {
          ctx.translate(256, 590);
          ctx.rotate(-Math.PI * 0.48);
          ctx.translate(-256, -540);
        } else if (isFloorLie) {
          const fu = this.action === 'lie_floor' ? 1 : Math.min(1, Math.max(0, (this.actionTime || 0) / 0.55));
          const fe = fu * fu * (3 - 2 * fu);
          ctx.translate(256, lerp(540, 888, fe));
          ctx.rotate(-fe * Math.PI * 0.48);
          ctx.translate(-256, -540);
        } else if (isHorizontalSwim) {
          // True horizontal freestyle swimmer (matches 3a3cbb32 / 3907e6ea / 6a6adc61): flat in water with gentle bob
          const swBob = Math.sin((this.actionTime || 0) * 5.0) * 10;
          ctx.translate(256, 510 + swBob);
          ctx.rotate(-Math.PI * 0.44);
          ctx.translate(-256, -520);
        } else if (isFallAir) {
          // True back-down mid-air fall (matches ca390bdc / download 13)
          const wobble = Math.sin((this.actionTime || 0) * 9.0) * 0.08;
          ctx.translate(256, 500);
          ctx.rotate(-Math.PI * 0.42 + wobble);
          ctx.translate(-256, -540);
        } else if (isTripRot) {
          // Pitching headlong forward (matches download 14 & download 1)
          ctx.translate(256, 580);
          ctx.rotate(Math.PI * 0.30);
          ctx.translate(-256, -540);
        } else if (isSlipRot) {
          // Kicking feet up and tipping backward (matches download 1)
          ctx.translate(256, 600);
          ctx.rotate(-Math.PI * 0.30);
          ctx.translate(-256, -540);
        }
      }

      const arch = HumanArchetypes[this.archetypeId] || HumanArchetypes.ref_guy;
      if (arch && arch.species) {
        this._drawAnimal(ctx, arch, null, null);
        // Apply crisp white paper-cutout sticker halo (makes 2.5D animals pop off richly lit 3D backgrounds!)
        if (!this._haloCanvas) {
          this._haloCanvas = document.createElement('canvas');
          this._haloCanvas.width = W; this._haloCanvas.height = H;
          this._haloCtx = this._haloCanvas.getContext('2d');
        }
        const hc = this._haloCtx;
        hc.clearRect(0, 0, W, H);
        hc.drawImage(ctx.canvas, 0, 0);
        ctx.save();
        ctx.globalCompositeOperation = 'destination-over';
        ctx.filter = 'brightness(0) invert(1)';
        const off = [[-6,0],[6,0],[0,-6],[0,6],[-4,-4],[4,-4],[-4,4],[4,4]];
        for (let oi = 0; oi < off.length; oi++) ctx.drawImage(this._haloCanvas, off[oi][0], off[oi][1]);
        ctx.restore();
        if (flipAimLeft) ctx.restore();
      this.texture.needsUpdate = true;
        return;
      }
      const mirrored = (this.activeView === 'front-left' || this.activeView === 'back-left');
      const cView = this.activeView === 'front-left' ? 'front-right' : (this.activeView === 'back-left' ? 'back-right' : this.activeView);
      const isFrontWalk = (cView === 'front' || cView === 'back');
      const facing = (cView === 'front-right' || cView === 'back-right') ? 1 : 0.45;

      const cp = Math.max(0, Math.min(1, this.colorProgress));
      const colors = {
        skin: this._lerpHex(arch.skinGraphite, arch.skinColor, cp),
        hair: this._lerpHex(arch.hairGraphite, arch.hairColor, cp),
        hairInk: cp > 0.4 ? '52, 34, 22' : '24, 24, 29',
        jacket: this._lerpHex(arch.jacketGraphite, arch.jacketColor, cp),
        shirt: this._lerpHex(arch.shirtGraphite, arch.shirtColor, cp),
        pant: this._lerpHex(arch.pantGraphite, arch.pantColor, cp),
        boot: this._lerpHex(arch.bootGraphite, arch.bootColor, cp)
      };

      const rng = createRNG(5501 + (boilFrame % 3) * 199);
      const fnA = HumanAnimations[this.prevAction] || HumanAnimations.idle;
      const fnB = HumanAnimations[this.action] || HumanAnimations.idle;
      const bp = this.beatProgress !== undefined ? this.beatProgress : 0.5;
      // each side of a blend runs on its own clock: an idle pose keeps breathing while a walk
      // cycle is driven by distance travelled (no foot sliding, no frozen mannequin)
      const p = blendPoses(fnA(this.prevActionTime, facing, isFrontWalk, bp), fnB(this.actionTime, facing, isFrontWalk, bp), this.blendWeight);
      this.lastPose = p;

      const shMidX = (p.shLX + p.shRX) * 0.5;
      const shMidY = (p.shLY + p.shRY) * 0.5;
      const headX = shMidX + Math.sin(p.torsoLean) * 82 + (p.headOffX || 0);
      const headY = shMidY - 114 + Math.abs(p.torsoLean) * 32 + (p.headOffY || 0);

      ctx.save();
      if (mirrored) {
        ctx.translate(W, 0);
        ctx.scale(-1, 1);
      }

      const footDir = isFrontWalk ? 0.35 : 1.0;

      // 1. Far Arm
      this._drawSeamlessLimbChain(ctx, p.shRX, p.shRY, p.elRX, p.elRY, p.haRX, p.haRY, 22, 18, 14, colors.jacket, rng);
      this._drawAnatomicalHand(ctx, p.haRX, p.haRY, Math.atan2(p.haRY - p.elRY, p.haRX - p.elRX), -1, p.gripMode, colors.skin, rng);

      const isFemale = arch.gender === 'female';
      const shIn = isFemale ? 16 : (arch.build === 'broad_hero' ? -22 : (arch.build === 'stocky' ? -14 : (arch.build === 'child' ? 14 : 0)));

      // 2. Seamless Legs & Boots (or Skirt + Lower Legs for female skirt archetypes!)
      const legFill = arch.skirt ? colors.skin : colors.pant;
      this._drawSeamlessLimbChain(ctx, p.rHipX, p.hipY, p.rKneeX, p.rKneeY, p.rFootX, p.rFootY, isFemale ? 22 : 27, isFemale ? 18 : 22, 14, legFill, rng);
      this._drawBoot(ctx, p.rFootX, p.rFootY, footDir, colors.boot, rng);

      this._drawSeamlessLimbChain(ctx, p.lHipX, p.hipY, p.lKneeX, p.lKneeY, p.lFootX, p.lFootY, isFemale ? 22 : 28, isFemale ? 18 : 22, 14, legFill, rng);
      this._drawBoot(ctx, p.lFootX, p.lFootY, footDir, colors.boot, rng);

      // Optional A-Line Midi Skirt (Younger Aunt ref_07.jpg!)
      if (arch.skirt) {
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = colors.pant;
        ctx.beginPath();
        ctx.moveTo(p.hipX - 54, p.hipY - 8);
        ctx.lineTo(p.hipX + 54, p.hipY - 8);
        ctx.lineTo(p.hipX + 94, p.hipY + 215);
        ctx.lineTo(p.hipX - 94, p.hipY + 215);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        drawGraphiteBezier(ctx, p.hipX - 54, p.hipY - 8, p.hipX - 72, p.hipY + 100, p.hipX - 88, p.hipY + 170, p.hipX - 94, p.hipY + 215, { passes: 3, width: 2.1, alpha: 0.78, steps: 6, rng });
        drawGraphiteBezier(ctx, p.hipX + 54, p.hipY - 8, p.hipX + 72, p.hipY + 100, p.hipX + 88, p.hipY + 170, p.hipX + 94, p.hipY + 215, { passes: 3, width: 2.1, alpha: 0.78, steps: 6, rng });
        drawGraphiteBezier(ctx, p.hipX - 94, p.hipY + 215, p.hipX, p.hipY + 228, p.hipX, p.hipY + 228, p.hipX + 94, p.hipY + 215, { passes: 3, width: 2.1, alpha: 0.78, steps: 6, rng });
      }

      // 3. NECK DRAWN FIRST (tucks cleanly UNDER the shirt & jacket collar — ZERO floating box!)
      this._drawNeckUnderCollar(ctx, headX, headY, shMidX, shMidY, colors.skin, rng);

      // 4. Torso: Fitted Feminine Blouse/Apron OR Open Collared Male Jacket
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = colors.jacket;
      ctx.beginPath();
      if (isFemale) {
        const wL = p.hipX - 54, wR = p.hipX + 54;
        ctx.moveTo(p.shLX + shIn - 12, p.shLY - 8);
        ctx.lineTo(p.shRX - shIn + 12, p.shRY - 8);
        ctx.quadraticCurveTo(p.hipX + 46, (shMidY + p.hipY) * 0.54, wR, p.hipY + 12);
        ctx.lineTo(wL, p.hipY + 12);
        ctx.quadraticCurveTo(p.hipX - 46, (shMidY + p.hipY) * 0.54, p.shLX + shIn - 12, p.shLY - 8);
      } else {
        ctx.moveTo(p.shLX - 20, p.shLY - 10);
        ctx.lineTo(p.shRX + 20, p.shRY - 10);
        ctx.lineTo(p.hipX + 76, p.hipY + 24);
        ctx.lineTo(p.hipX - 74, p.hipY + 24);
      }
      ctx.closePath();
      ctx.fill();

      if (arch.apron && (cView === 'front' || cView === 'front-right')) {
        // Dark Restoration Lab Apron over teal turtleneck (ref_11.jpg!)
        ctx.fillStyle = colors.shirt;
        ctx.beginPath();
        ctx.moveTo(shMidX - 34, shMidY + 38);
        ctx.lineTo(shMidX + 34, shMidY + 38);
        ctx.lineTo(p.hipX + 54, p.hipY + 36);
        ctx.lineTo(p.hipX - 54, p.hipY + 36);
        ctx.closePath();
        ctx.fill();
      } else if (!isFemale && (cView === 'front' || cView === 'front-right')) {
        const shirtShift = cView === 'front-right' ? 12 : 0;
        ctx.fillStyle = colors.shirt;
        ctx.beginPath();
        ctx.moveTo(shMidX - 26 + shirtShift, shMidY - 12);
        ctx.lineTo(shMidX + 26 + shirtShift, shMidY - 12);
        ctx.lineTo(p.hipX + 34 + shirtShift, p.hipY + 26);
        ctx.lineTo(p.hipX - 32 + shirtShift, p.hipY + 26);
        ctx.closePath();
        ctx.fill();

        if (arch.stripedShirt) {
          ctx.strokeStyle = 'rgba(42, 46, 56, 0.24)';
          ctx.lineWidth = 1.6;
          for (let sx = -18; sx <= 20; sx += 10) {
            ctx.beginPath();
            ctx.moveTo(shMidX + sx + shirtShift, shMidY - 6);
            ctx.lineTo(p.hipX + sx * 1.05 + shirtShift, p.hipY + 22);
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      const tL = isFemale ? p.hipX - 54 : p.hipX - 74;
      const tR = isFemale ? p.hipX + 54 : p.hipX + 76;
      drawGraphiteBezier(ctx, p.shLX + shIn - 16, p.shLY - 10, shMidX, shMidY - 18, shMidX, shMidY - 18, p.shRX - shIn + 16, p.shRY - 10, { passes: 4, width: 2.2, alpha: 0.78, jitter: 1.6, steps: 6, rng });
      drawGraphiteBezier(ctx, p.shLX + shIn - 12, p.shLY + 22, (p.shLX + tL) * 0.5, (p.shLY + p.hipY) * 0.5, (p.shLX + tL) * 0.5, (p.shLY + p.hipY) * 0.5, tL, p.hipY + 18, { passes: 3, width: 2.1, alpha: 0.78, jitter: 1.6, steps: 7, rng });
      drawGraphiteBezier(ctx, p.shRX - shIn + 12, p.shRY + 22, (p.shRX + tR) * 0.5, (p.shRY + p.hipY) * 0.5, (p.shRX + tR) * 0.5, (p.shRY + p.hipY) * 0.5, tR, p.hipY + 18, { passes: 3, width: 2.1, alpha: 0.78, jitter: 1.6, steps: 7, rng });
      drawGraphiteBezier(ctx, tL, p.hipY + 18, p.hipX, p.hipY + 28, p.hipX, p.hipY + 28, tR, p.hipY + 18, { passes: 3, width: 2.1, alpha: 0.78, jitter: 1.6, steps: 6, rng });
      if (!isFemale && (cView === 'front' || cView === 'front-right')) {
        const sShift = cView === 'front-right' ? 12 : 0;
        drawGraphiteBezier(ctx, shMidX - 26 + sShift, shMidY - 10, shMidX - 28 + sShift, (shMidY + p.hipY) * 0.5, p.hipX - 32 + sShift, p.hipY - 20, p.hipX - 32 + sShift, p.hipY + 24, { passes: 3, width: 2.1, alpha: 0.76, steps: 6, rng });
        drawGraphiteBezier(ctx, shMidX + 26 + sShift, shMidY - 10, shMidX + 28 + sShift, (shMidY + p.hipY) * 0.5, p.hipX + 34 + sShift, p.hipY - 20, p.hipX + 34 + sShift, p.hipY + 24, { passes: 3, width: 2.1, alpha: 0.76, steps: 6, rng });
        drawGraphiteBezier(ctx, shMidX - 26 + sShift, shMidY - 12, shMidX - 46 + sShift, shMidY + 8, shMidX - 40 + sShift, shMidY + 24, shMidX - 26 + sShift, shMidY + 18, { passes: 3, width: 1.9, alpha: 0.74, steps: 5, rng });
        drawGraphiteBezier(ctx, shMidX + 26 + sShift, shMidY - 12, shMidX + 46 + sShift, shMidY + 8, shMidX + 40 + sShift, shMidY + 24, shMidX + 26 + sShift, shMidY + 18, { passes: 3, width: 1.9, alpha: 0.74, steps: 5, rng });
      }
      drawGraphiteHatching(ctx, p.hipX - 42, (shMidY + p.hipY) * 0.5, 16, 80, -0.22, 14, { rng, alpha: 0.16, width: 1.1 });
      if (this.coatWatch) {
        const px = shMidX + 34, py = shMidY + 86;
        ctx.save();
        ctx.strokeStyle = '#c89b2c'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 14, py + 24, px + 4, py + 44); ctx.stroke();
        ctx.fillStyle = '#e6be52'; ctx.beginPath(); ctx.arc(px + 4, py + 44, 4.5, 0, Math.PI * 2); ctx.fill();
        if (this.coatHole) {
          ctx.fillStyle = '#22242c'; ctx.beginPath(); ctx.arc(px - 2, py + 4, 6, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(40,40,48,0.6)'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(px - 2, py); ctx.quadraticCurveTo(px - 10, py - 24, px + 6, py - 46); ctx.stroke();
        }
        ctx.restore();
      }

      // 5. Sculpted Head (sits cleanly over the tucked neck!)
      const popAge = this._exprPopTime !== undefined ? ((this.actionTime || 0) - this._exprPopTime) : 99;
      if (popAge >= 0 && popAge < 0.30) {
        let sx = 1, sy = 1;
        if (popAge < 0.09) { const u = popAge / 0.09; sy = lerp(1.0, 0.80, u); sx = lerp(1.0, 1.18, u); }
        else if (popAge < 0.19) { const u = (popAge - 0.09) / 0.10; sy = lerp(0.80, 1.22, u); sx = lerp(1.18, 0.86, u); }
        else { const u = (popAge - 0.19) / 0.11; sy = lerp(1.22, 1.0, u); sx = lerp(0.86, 1.0, u); }
        const pivY = headY + 46;
        ctx.save();
        ctx.translate(headX, pivY);
        ctx.scale(sx, sy);
        ctx.translate(-headX, -pivY);
        this._drawHead(ctx, headX, headY, cView, arch, colors, rng);
        ctx.restore();
      } else {
        this._drawHead(ctx, headX, headY, cView, arch, colors, rng);
      }

      // 6. Near Arm
      this._drawSeamlessLimbChain(ctx, p.shLX, p.shLY, p.elLX, p.elLY, p.haLX, p.haLY, 23, 19, 14, colors.jacket, rng);
      this._drawAnatomicalHand(ctx, p.haLX, p.haLY, Math.atan2(p.haLY - p.elLY, p.haLX - p.elLX), 1, p.gripMode, colors.skin, rng);
      if (p.handProp) this._drawHandProp(ctx, p.haLX, p.haLY, p.handProp, this.actionTime, rng);

      ctx.restore();
      if (hasBodyRot) {
        ctx.restore();
      }
      if (isHorizontalSwim) {
        // Sketched foamy water surface + white splash ripples around the swimmer!
        ctx.save();
        const st = this.actionTime || 0;
        ctx.fillStyle = this.colorProgress > 0.25 ? 'rgba(66, 152, 206, 0.52)' : 'rgba(170, 178, 188, 0.48)';
        ctx.fillRect(24, 540, 464, 260);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
        for (let wi = 0; wi < 4; wi++) {
          const wy = 538 + wi * 24 + Math.sin(st * 6 + wi) * 6;
          ctx.beginPath();
          ctx.moveTo(48 + wi * 18, wy);
          ctx.quadraticCurveTo(160, wy - 10, 270, wy + 6);
          ctx.quadraticCurveTo(370, wy - 8, 456 - wi * 14, wy);
          ctx.stroke();
        }
        // Splash droplets flying off stroke
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#244866'; ctx.lineWidth = 1.6;
        for (let di = 0; di < 6; di++) {
          const dx = 110 + di * 58 + Math.sin(st * 11 + di * 2) * 14;
          const dy = 478 + Math.cos(st * 13 + di) * 24;
          ctx.beginPath(); ctx.arc(dx, dy, 4.5 + (di % 2) * 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      } else if (isHorizontalSleep) {
        // Sketched pillow tucked beneath head + natural blanket starting BELOW shoulders (neck & shoulders clearly connected!) + peeking feet
        ctx.save();
        ctx.fillStyle = '#f4f0e8'; ctx.strokeStyle = '#23232a'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.roundRect(42, 608, 128, 52, 16); ctx.fill(); ctx.stroke();
        ctx.fillStyle = this.colorProgress > 0.25 ? '#9bb8d4' : '#c8c8cc';
        ctx.strokeStyle = '#23232a'; ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.moveTo(222, 534);
        ctx.quadraticCurveTo(335, 512, 444, 542);
        ctx.lineTo(448, 668);
        ctx.lineTo(216, 668);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#edf1f5';
        ctx.beginPath(); ctx.roundRect(210, 530, 22, 138, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#d8d4cc';
        ctx.beginPath(); ctx.ellipse(462, 580, 16, 10, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(462, 622, 16, 10, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2a2a32';
        ctx.font = '700 26px Georgia, serif';
        const zf = Math.sin((this.actionTime || 0) * 2.5) * 6;
        ctx.fillText('z', 112, 486 + zf);
        ctx.font = '700 20px Georgia, serif';
        ctx.fillText('z', 138, 458 - zf * 0.6);
        ctx.restore();
      } else if (this.action === 'drown_struggle') {
        // Cleanly submerge lower body below chest waterline (NO ugly solid rectangle box!) + organic hand-drawn foam arcs & splash sprays
        const wt = this.actionTime || 0;
        const waterY = 518;
        ctx.save();
        ctx.clearRect(0, waterY, W, H - waterY);
        const wInk = this.colorProgress > 0.25 ? '#285a82' : '#3a3c42';
        const wFoam = this.colorProgress > 0.25 ? 'rgba(238, 248, 255, 0.90)' : 'rgba(236, 238, 242, 0.86)';
        // Organic tapered foam wave strokes around chest
        for (let wi = 0; wi < 3; wi++) {
          const wy = waterY - 4 + wi * 14 + Math.sin(wt * 7.5 + wi * 1.4) * 5;
          const span = 150 + wi * 32;
          ctx.strokeStyle = wi === 0 ? wFoam : wInk;
          ctx.lineWidth = wi === 0 ? 7.0 : 2.2;
          ctx.lineCap = 'round';
          ctx.globalAlpha = 0.88 - wi * 0.22;
          ctx.beginPath();
          ctx.moveTo(256 - span, wy + 8);
          ctx.quadraticCurveTo(256 - span * 0.45, wy - 9, 256, wy + 2);
          ctx.quadraticCurveTo(256 + span * 0.45, wy - 9, 256 + span, wy + 8);
          ctx.stroke();
        }
        // Dynamic hand-drawn water splash arcs bursting up from thrashing arms
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = wFoam; ctx.lineWidth = 3.2;
        [-1, 1].forEach((side, si) => {
          const ph = (wt * 3.4 + si * 0.5) % 1.0;
          const sx = 256 + side * (78 + ph * 64);
          const sy = waterY - 12 - Math.sin(ph * Math.PI) * 74;
          ctx.beginPath();
          ctx.moveTo(256 + side * 66, waterY);
          ctx.quadraticCurveTo(256 + side * (86 + ph * 34), sy - 16, sx, sy);
          ctx.stroke();
        });
        ctx.restore();
      } else if (this.action === 'wake_up' || this.action === 'wake_stretch') {
        // Sketched blanket bunched across lap as character sits up stretching in bed
        ctx.save();
        ctx.fillStyle = this.colorProgress > 0.25 ? '#9bb8d4' : '#c8c8cc';
        ctx.strokeStyle = '#23232a'; ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(118, 725);
        ctx.quadraticCurveTo(256, 692, 394, 725);
        ctx.lineTo(410, 955);
        ctx.lineTo(102, 955);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (this.action === 'drown_thrash' || this.action === 'swim_tread' || this.action === 'swim') {
        // Submerge lower body below waterline (NEVER standing on a blue floor!) + draw animated sketched water ripples & splashes!
        const wt = this.actionTime || 0;
        const waterY = 515;
        ctx.save();
        ctx.clearRect(0, waterY, W, H - waterY);
        // Animated expanding sketchy concentric water ripple ovals
        const waterInk = this.colorProgress > 0.25 ? '#2b5f8c' : '#3a3c42';
        const foamCol = this.colorProgress > 0.25 ? 'rgba(235, 248, 255, 0.88)' : 'rgba(240, 240, 244, 0.85)';
        for (let ri = 0; ri < 3; ri++) {
          const ph = ((wt * 1.4 + ri * 0.33) % 1.0);
          const rx = 86 + ph * 145;
          const ry = 18 + ph * 26;
          ctx.globalAlpha = Math.max(0.12, 1.0 - ph * 0.88);
          ctx.strokeStyle = ri === 0 ? foamCol : waterInk;
          ctx.lineWidth = 3.2 - ph * 1.4;
          ctx.beginPath();
          ctx.ellipse(256, waterY + 6 + ri * 5, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Wavy white foam collar around chest/shoulders
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = foamCol;
        ctx.strokeStyle = waterInk;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(110, waterY + 12);
        for (let wx = 110; wx <= 402; wx += 24) {
          const wy = waterY + Math.sin(wx * 0.08 + wt * 8.5) * 8;
          ctx.lineTo(wx, wy);
        }
        ctx.lineTo(402, waterY + 26);
        ctx.lineTo(110, waterY + 26);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Dynamic flying splash droplets when thrashing!
        if (this.action === 'drown_thrash') {
          ctx.fillStyle = foamCol;
          ctx.strokeStyle = waterInk;
          ctx.lineWidth = 1.8;
          for (let di = 0; di < 6; di++) {
            const dp = ((wt * 2.4 + di * 0.17) % 1.0);
            const side = di % 2 === 0 ? -1 : 1;
            const dx = 256 + side * (78 + dp * 82 + (di * 13 % 25));
            const dy = waterY - 12 - Math.sin(dp * Math.PI) * 95;
            ctx.beginPath();
            ctx.ellipse(dx, dy, 6.5, 9.5, side * 0.35, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      // Subtle directional sunlight key/shadow wash so 2.5D characters integrate with 3D scene lighting
      ctx.save();
      ctx.globalCompositeOperation = 'source-atop';
      const lg = ctx.createLinearGradient(96, 160, 416, 860);
      lg.addColorStop(0.0, this.colorProgress > 0.25 ? 'rgba(255, 240, 205, 0.14)' : 'rgba(255, 255, 255, 0.08)');
      lg.addColorStop(0.55, 'rgba(0, 0, 0, 0.0)');
      lg.addColorStop(1.0, this.colorProgress > 0.25 ? 'rgba(32, 42, 68, 0.18)' : 'rgba(24, 24, 30, 0.14)');
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      // Crisp white paper-cutout sticker rim halo (matching viral 2.5D diorama style!)
      if (this.colorProgress > 0.25 && !isHorizontalSleep) {
        if (!this._haloCanvas) {
          this._haloCanvas = document.createElement('canvas');
          this._haloCanvas.width = W; this._haloCanvas.height = H;
          this._haloCtx = this._haloCanvas.getContext('2d');
        }
        const hc = this._haloCtx;
        hc.clearRect(0, 0, W, H);
        hc.drawImage(ctx.canvas, 0, 0);
        ctx.save();
        ctx.globalCompositeOperation = 'destination-over';
        ctx.filter = 'brightness(0) invert(1)';
        const off = [[-5,0],[5,0],[0,-5],[0,5],[-3,-3],[3,-3],[-3,3],[3,3]];
        for (let oi = 0; oi < off.length; oi++) ctx.drawImage(this._haloCanvas, off[oi][0], off[oi][1]);
        ctx.restore();
      }
      this.texture.needsUpdate = true;
    }

    setMouthState(state) { if (this.mouthState !== state) { this.mouthState = state; this.lastRenderedKey = ''; } }
    setEyeState(state) { if (this.eyeState !== state) { this.eyeState = state; this.lastRenderedKey = ''; } }
    setExpression(expr) { if (this.expression !== expr) { this.expression = expr; this.lastRenderedKey = ''; } }
    getViewLabel() { return VIEW_LABELS[this.activeView] || this.activeView.toUpperCase(); }

    update(camera, boilFrame, options = {}) {
      this.mesh.lookAt(camera.position.x, this.mesh.position.y, camera.position.z);

      const camDir = new THREE.Vector3().subVectors(camera.position, this.mesh.position);
      camDir.y = 0;
      if (camDir.lengthSq() > 1e-6) camDir.normalize();

      let angle = Math.atan2(camDir.x, camDir.z) - Math.atan2(this.forwardVector.x, this.forwardVector.z);
      while (angle > Math.PI) angle -= 2 * Math.PI;
      while (angle < -Math.PI) angle += 2 * Math.PI;

      const deg = (angle * 180) / Math.PI;
      let nextView = 'front';
      if (deg >= -28 && deg <= 28) nextView = 'front';
      else if (deg > 28 && deg <= 128) nextView = 'front-left';
      else if (deg < -28 && deg >= -128) nextView = 'front-right';
      else if (deg > 128 && deg <= 158) nextView = 'back-left';
      else if (deg < -128 && deg >= -158) nextView = 'back-right';
      else nextView = 'back';

      this.activeView = nextView;
      if (options.prevAction) this.prevAction = options.prevAction;
      if (options.action) this.action = options.action;
      if (options.blendWeight !== undefined) this.blendWeight = options.blendWeight;
      if (options.time !== undefined) this.actionTime = options.time;
      if (options.prevTime !== undefined) this.prevActionTime = options.prevTime;
      if (options.beatProgress !== undefined) this.beatProgress = options.beatProgress;
      this.coatWatch = Boolean(options.coatWatch);
      this.coatHole = Boolean(options.coatHole);
      if (options.colorProgress !== undefined) this.colorProgress = options.colorProgress;
      if (options.mouthState) this.mouthState = options.mouthState;
      if (options.eyeState) this.eyeState = options.eyeState;
      if (options.expression) {
        if (this.expression && options.expression !== this.expression) {
          this._exprPopTime = options.time !== undefined ? options.time : (this.actionTime || 0);
        }
        this.expression = options.expression;
      }

      // Keep the graphite boil keyed at 12 FPS, but redraw moving poses at the storyboard FPS;
      // otherwise walk/reach/actionTime animation silently freezes on every other 24-FPS frame.
      const animationFps = Math.max(1, Number(options.fps) || 24);
      const exprPopActive = this._exprPopTime !== undefined && ((this.actionTime || 0) - this._exprPopTime >= 0) && ((this.actionTime || 0) - this._exprPopTime < 0.32);
      const animatedExpression = exprPopActive || ['happy', 'sad', 'excited', 'angry_steam', 'dizzy', 'crying_hard', 'worried', 'confused'].includes(this.expression);
      const poseTimeKey = (this.action !== 'idle' || this.prevAction !== 'idle' || animatedExpression)
        ? Math.round(this.actionTime * animationFps)
        : 0;
      if (options.aimDir !== undefined) this.aimDir = options.aimDir;
      const bpKey = (this.action === 'tuck_watch' || this.action === 'pull_watch' || this.action === 'kneel_impact' || this.action === 'aim_pistol' || this.action === 'aim_rifle')
        ? Math.round((this.beatProgress || 0) * animationFps)
        : 0;
      const renderKey = `${this.archetypeId}|${this.activeView}|${this.prevAction}>${this.action}:${Math.round(this.blendWeight * 10)}:${bpKey}|${boilFrame}:${poseTimeKey}|${this.mouthState}|${this.eyeState}|${this.expression}|${this.coatWatch ? 1 : 0}${this.coatHole ? 1 : 0}|${Math.round(this.colorProgress * 20)}`;
      if (renderKey !== this.lastRenderedKey) {
        this._renderArticulatedFrame(boilFrame);
        this.lastRenderedKey = renderKey;
      }
      this.mesh.updateMatrixWorld(true);

      return this.getViewLabel();
    }

    /**
     * World position of a hand in the last rendered pose — used to grip props in a real hand.
     * `side` is 'L' (the prop hand) or 'R'. The result sits slightly in front of the billboard.
     */
    getHandWorld(side, target) {
      const p = this.lastPose;
      const out = target || new THREE.Vector3();
      if (!p) return this.mesh.getWorldPosition(out);
      const W = this.canvasW, H = this.canvasH;
      const px = side === 'R' ? p.haRX : p.haLX, py = side === 'R' ? p.haRY : p.haLY;
      const mirrored = (this.activeView === 'front-left' || this.activeView === 'back-left');
      out.set(((mirrored ? W - px : px) / W - 0.5) * this.worldWidth, (0.5 - py / H) * this.worldHeight, 0.12);
      return this.mesh.localToWorld(out);
    }
  }

  global.HumanArchetypes = HumanArchetypes;
  global.HumanAnimations = HumanAnimations;
  global.Character25D = Character25D;
})(window);
