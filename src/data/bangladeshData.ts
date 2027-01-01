export interface DivisionData {
  name: string;
  bnName: string;
  districts: {
    name: string;
    bnName: string;
    upazilas: {
      name: string;
      bnName: string;
      areas: string[];
    }[];
  }[];
}

export const BANGLADESH_LOCATIONS: DivisionData[] = [
  {
    name: 'Dhaka',
    bnName: 'ঢাকা বিভাগ',
    districts: [
      {
        name: 'Dhaka',
        bnName: 'ঢাকা',
        upazilas: [
          { name: 'Savar', bnName: 'সাভার', areas: ['Ashulia', 'Nabinagar', 'Baypain', 'Hemayetpur', 'Savar Sadar', 'Ganakbari'] },
          { name: 'Uttara', bnName: 'উত্তরা', areas: ['Sector 1', 'Sector 3', 'Sector 7', 'Sector 11', 'Sector 13', 'Abdullapur'] },
          { name: 'Mirpur', bnName: 'মিরপুর', areas: ['Mirpur 1', 'Mirpur 2', 'Mirpur 10', 'Mirpur 12', 'Kazipara', 'Sheorapara'] },
          { name: 'Dhanmondi', bnName: 'ধানমন্ডি', areas: ['Dhanmondi 27', 'Jigatola', 'Kalabagan', 'Shankar'] },
          { name: 'Gulshan', bnName: 'গুলশান', areas: ['Gulshan 1', 'Gulshan 2', 'Banani', 'Baridhara', 'Mohakhali'] },
          { name: 'Tejgaon', bnName: 'তেজগাঁও', areas: ['Kawran Bazar', 'Farmgate', 'Nakhalpara'] }
        ]
      },
      {
        name: 'Gazipur',
        bnName: 'গাজীপুর',
        upazilas: [
          { name: 'Gazipur Sadar', bnName: 'গাজীপুর সদর', areas: ['Joydebpur', 'Chandana', 'Chowrasta', 'Bara Bari'] },
          { name: 'Tongi', bnName: 'টঙ্গী', areas: ['Station Road', 'Mill Gate', 'Eker Chowrasta'] },
          { name: 'Kaliakair', bnName: 'কালিয়াকৈর', areas: ['Mouchak', 'Safipur', 'Kaliakair Sadar'] }
        ]
      },
      {
        name: 'Narayanganj',
        bnName: 'নারায়ণগঞ্জ',
        upazilas: [
          { name: 'Narayanganj Sadar', bnName: 'নারায়ণগঞ্জ সদর', areas: ['Chashara', 'Puran Naryanganj', 'Mandal Para'] },
          { name: 'Sonargaon', bnName: 'সোনারগাঁও', areas: ['Mograpara', 'Kanchpur', 'Panam City'] },
          { name: 'Rupganj', bnName: 'রূপগঞ্জ', areas: ['Bhulta', 'Kanchan', 'Purbachal'] }
        ]
      },
      {
        name: 'Tangail',
        bnName: 'টাঙ্গাইল',
        upazilas: [
          { name: 'Tangail Sadar', bnName: 'টাঙ্গাইল সদর', areas: ['New Bus Terminal', 'Nagtola', 'Paikpara'] },
          { name: 'Madhupur', bnName: 'মধুপুর', areas: ['Madhupur Bazar', 'Aralia'] },
          { name: 'Ghatail', bnName: 'ঘাটাইল', areas: ['Ghatail Sadar', 'Sangishila'] }
        ]
      },
      {
        name: 'Manikganj',
        bnName: 'মানিকগঞ্জ',
        upazilas: [
          { name: 'Manikganj Sadar', bnName: 'মানিকগঞ্জ সদর', areas: ['Bus Stand', 'Basila', 'Town'] },
          { name: 'Singair', bnName: 'সিঙ্গাইr', areas: ['Hemayetpur Road', 'Singair Bazar'] }
        ]
      },
      {
        name: 'Munshiganj',
        bnName: 'মুন্সিগঞ্জ',
        upazilas: [
          { name: 'Munshiganj Sadar', bnName: 'মুন্সিগঞ্জ সদর', areas: ['Kachari', 'Super Market'] },
          { name: 'Sreenagar', bnName: 'শ্রীনগর', areas: ['Haimchar', 'Bhagyakul'] }
        ]
      },
      {
        name: 'Narsingdi',
        bnName: 'নরসিংদী',
        upazilas: [
          { name: 'Narsingdi Sadar', bnName: 'নরসিংদী সদর', areas: ['Bhelaia', 'Velanagar'] },
          { name: 'Raipura', bnName: 'রায়পুরা', areas: ['Marjal', 'Raipura Bazar'] }
        ]
      },
      {
        name: 'Faridpur',
        bnName: 'ফরিদপুর',
        upazilas: [
          { name: 'Faridpur Sadar', bnName: 'ফরিদপুর সদর', areas: ['Goalchamart', 'Alipur'] }
        ]
      },
      {
        name: 'Kishoreganj',
        bnName: 'কিশোরগঞ্জ',
        upazilas: [
          { name: 'Kishoreganj Sadar', bnName: 'কিশোরগঞ্জ সদর', areas: ['Batala', 'Boro Bazar'] }
        ]
      },
      {
        name: 'Madaripur',
        bnName: 'মাদারীপুর',
        upazilas: [
          { name: 'Madaripur Sadar', bnName: 'মাদারীপুর সদর', areas: ['Puran Bazar', 'Lakkhipur'] }
        ]
      },
      {
        name: 'Rajbari',
        bnName: 'রাজবাড়ী',
        upazilas: [
          { name: 'Rajbari Sadar', bnName: 'রাজবাড়ী সদর', areas: ['Goalanda More', 'Bara Bazar'] }
        ]
      },
      {
        name: 'Shariatpur',
        bnName: 'শরীয়তপুর',
        upazilas: [
          { name: 'Shariatpur Sadar', bnName: 'শরীয়তপুর সদর', areas: ['Palong', 'Court Road'] }
        ]
      },
      {
        name: 'Gopalganj',
        bnName: 'গোপালগঞ্জ',
        upazilas: [
          { name: 'Gopalganj Sadar', bnName: 'গোপালগঞ্জ সদর', areas: ['Bank Para', 'Station Road'] }
        ]
      }
    ]
  },
  {
    name: 'Chittagong',
    bnName: 'চট্টগ্রাম বিভাগ',
    districts: [
      {
        name: 'Chittagong',
        bnName: 'চট্টগ্রাম',
        upazilas: [
          { name: 'Kotwali', bnName: 'কোতোয়ালী', areas: ['Newmarket', 'Jamal Khan', 'Andorkilla', 'Laldighi'] },
          { name: 'Agrabad', bnName: 'আগ্রাবাদ', areas: ['Commercial Area', 'Pathantooly', 'Barik Building'] },
          { name: 'Pahartali', bnName: 'পাহাড়তলী', areas: ['AK Khan', 'Firoz Shah', 'Saraipara'] },
          { name: 'Nasirabad', bnName: 'নাসিরাবাদ', areas: ['GEC Circle', 'Nasirabad Industrial Area', 'Oxygen'] }
        ]
      },
      {
        name: 'Cox\'s Bazar',
        bnName: 'কক্সবাজার',
        upazilas: [
          { name: 'Cox\'s Bazar Sadar', bnName: 'কক্সবাজার সদর', areas: ['Kalatatli', 'Sugandha Point', 'Barmiz Market'] },
          { name: 'Chokoria', bnName: 'চকরিয়া', areas: ['Malumghat', 'Chokoria Bazar'] }
        ]
      },
      {
        name: 'Comilla',
        bnName: 'কুমিল্লা',
        upazilas: [
          { name: 'Comilla Sadar', bnName: 'কুমিল্লা সদর', areas: ['Kandirpar', 'Monoharpur', 'Racecourse'] },
          { name: 'Chandina', bnName: 'চান্দিনা', areas: ['Bus Stand', 'Chandina Bazar'] }
        ]
      },
      {
        name: 'Noakhali',
        bnName: 'নোয়াখালী',
        upazilas: [
          { name: 'Sudharam', bnName: 'সুধারাম', areas: ['Maijdee', 'Town Hall', 'Collectorate'] }
        ]
      },
      {
        name: 'Feni',
        bnName: 'ফেনী',
        upazilas: [
          { name: 'Feni Sadar', bnName: 'ফেনী সদর', areas: ['Trunk Road', 'Mohipal', 'Academy'] }
        ]
      },
      {
        name: 'Brahmanbaria',
        bnName: 'ব্রাহ্মণবাড়িয়া',
        upazilas: [
          { name: 'Brahmanbaria Sadar', bnName: 'ব্রাহ্মণবাড়িয়া সদর', areas: ['Taltola', 'Poura Park'] }
        ]
      },
      {
        name: 'Chandpur',
        bnName: 'চাঁদপুর',
        upazilas: [
          { name: 'Chandpur Sadar', bnName: 'চাঁদপুর সদর', areas: ['Puran Bazar', 'Bus Stand'] }
        ]
      },
      {
        name: 'Lakshmipur',
        bnName: 'লক্ষ্মীপুর',
        upazilas: [
          { name: 'Lakshmipur Sadar', bnName: 'লক্ষ্মীপুর সদর', areas: ['Jhumur', 'Chomuhani'] }
        ]
      },
      {
        name: 'Khagrachhari',
        bnName: 'খাগড়াছড়ি',
        upazilas: [
          { name: 'Khagrachhari Sadar', bnName: 'খাগড়াছড়ি সদর', areas: ['Shapla Chattar', 'College Gate'] }
        ]
      },
      {
        name: 'Bandarban',
        bnName: 'বান্দরবান',
        upazilas: [
          { name: 'Bandarban Sadar', bnName: 'বান্দরবান সদর', areas: ['Bus Station', 'Tassa Road'] }
        ]
      },
      {
        name: 'Rangamati',
        bnName: 'রাঙ্গামাটি',
        upazilas: [
          { name: 'Rangamati Sadar', bnName: 'রাঙ্গামাটি সদর', areas: ['Banani', 'Reserve Bazar'] }
        ]
      }
    ]
  },
  {
    name: 'Rajshahi',
    bnName: 'রাজশাহী বিভাগ',
    districts: [
      {
        name: 'Rajshahi',
        bnName: 'রাজশাহী',
        upazilas: [
          { name: 'Boalia', bnName: 'বোয়ালিয়া', areas: ['Shaheb Bazar', 'Alupatty', 'Laxmipur'] },
          { name: 'Rajpara', bnName: 'রাজপাড়া', areas: ['Ghoramara', 'C&B More'] }
        ]
      },
      {
        name: 'Bogra',
        bnName: 'বগুড়া',
        upazilas: [
          { name: 'Bogra Sadar', bnName: 'বগুড়া সদর', areas: ['Satmatha', 'Jaleswaritola', 'Khandaker Para'] }
        ]
      },
      {
        name: 'Pabna',
        bnName: 'পাবনা',
        upazilas: [
          { name: 'Pabna Sadar', bnName: 'পাবনা সদর', areas: ['Abdul Hamid Road', 'Traffics More'] }
        ]
      },
      {
        name: 'Sirajganj',
        bnName: 'সিরাজগঞ্জ',
        upazilas: [
          { name: 'Sirajganj Sadar', bnName: 'সিরাজগঞ্জ সদর', areas: ['Bazar Station', 'SS Road'] }
        ]
      },
      {
        name: 'Natore',
        bnName: 'নাটোর',
        upazilas: [
          { name: 'Natore Sadar', bnName: 'নাটোর সদর', areas: ['Kanaiakhali', 'Station Road'] }
        ]
      },
      {
        name: 'Naogaon',
        bnName: 'নওগাঁ',
        upazilas: [
          { name: 'Naogaon Sadar', bnName: 'নওগাঁ সদর', areas: ['Kachari Road', 'Thana Mor'] }
        ]
      },
      {
        name: 'Chapainawabganj',
        bnName: 'চাঁপাইনবাবগঞ্জ',
        upazilas: [
          { name: 'Chapainawabganj Sadar', bnName: 'চাঁপাইনবাবগঞ্জ সদর', areas: ['Bararia', 'Nimtala'] }
        ]
      },
      {
        name: 'Joypurhat',
        bnName: 'জয়পুরহাট',
        upazilas: [
          { name: 'Joypurhat Sadar', bnName: 'জয়পুরহাট সদর', areas: ['Station Road', 'College Road'] }
        ]
      }
    ]
  },
  {
    name: 'Khulna',
    bnName: 'খুলনা বিভাগ',
    districts: [
      {
        name: 'Khulna',
        bnName: 'খুলনা',
        upazilas: [
          { name: 'Sonadanga', bnName: 'সোনাডাঙ্গা', areas: ['Bus Terminal', 'Nirala', 'Royal More'] },
          { name: 'Khalishpur', bnName: 'খালিশপুর', areas: ['Goalpara', 'New Market'] },
          { name: 'Kotwali', bnName: 'কোতোয়ালী', areas: ['Shibbari', 'Boro Bazar'] }
        ]
      },
      {
        name: 'Jessore',
        bnName: 'যশোর',
        upazilas: [
          { name: 'Jessore Sadar', bnName: 'যশোর সদর', areas: ['Pal Baria', 'Rani Kothi', 'Darbhanga'] }
        ]
      },
      {
        name: 'Kushtia',
        bnName: 'কুষ্টিয়া',
        upazilas: [
          { name: 'Kushtia Sadar', bnName: 'কুষ্টিয়া সদর', areas: ['Majompur Gate', 'NS Road'] }
        ]
      },
      {
        name: 'Satkhira',
        bnName: 'সাতক্ষীরা',
        upazilas: [
          { name: 'Satkhira Sadar', bnName: 'সাতক্ষীরা সদর', areas: ['Sultanpur', 'Katia'] }
        ]
      },
      {
        name: 'Jhenaidah',
        bnName: 'ঝিনাইদह',
        upazilas: [
          { name: 'Jhenaidah Sadar', bnName: 'ঝিনাইদহ সদর', areas: ['Hazi Mohsin Road', 'Payra Chattar'] }
        ]
      },
      {
        name: 'Magura',
        bnName: 'মাগুরা',
        upazilas: [
          { name: 'Magura Sadar', bnName: 'মাগুরা সদর', areas: ['Vaina More', 'Dhaka Road'] }
        ]
      },
      {
        name: 'Narail',
        bnName: 'নড়াইল',
        upazilas: [
          { name: 'Narail Sadar', bnName: 'নড়াইল সদর', areas: ['Rupganj', 'Chowrasta'] }
        ]
      },
      {
        name: 'Bagerhat',
        bnName: 'বাগেরহাট',
        upazilas: [
          { name: 'Bagerhat Sadar', bnName: 'বাগেরহাট সদর', areas: ['Puran Bazar', 'Rail Road'] }
        ]
      },
      {
        name: 'Chuadanga',
        bnName: 'চুয়াডাঙ্গা',
        upazilas: [
          { name: 'Chuadanga Sadar', bnName: 'চুয়াডাঙ্গা সদর', areas: ['Boro Bazar', 'Station Road'] }
        ]
      },
      {
        name: 'Meherpur',
        bnName: 'মেহেরপুর',
        upazilas: [
          { name: 'Meherpur Sadar', bnName: 'মেহেরপুর সদর', areas: ['Bazar Road', 'College More'] }
        ]
      }
    ]
  },
  {
    name: 'Barisal',
    bnName: 'বরিশাল বিভাগ',
    districts: [
      {
        name: 'Barisal',
        bnName: 'বরিশাল',
        upazilas: [
          { name: 'Barisal Sadar', bnName: 'বরিশাল সদর', areas: ['Sadar Road', 'Rupatali', 'Nathullabad', 'Katpukur Para'] }
        ]
      },
      {
        name: 'Patuakhali',
        bnName: 'পটুয়াখালী',
        upazilas: [
          { name: 'Patuakhali Sadar', bnName: 'পটুয়াখালী সদর', areas: ['Puratan Bazar', 'Launch Ghat'] }
        ]
      },
      {
        name: 'Bhola',
        bnName: 'ভোলা',
        upazilas: [
          { name: 'Bhola Sadar', bnName: 'ভোলা সদর', areas: ['New Market', 'Kalitala'] }
        ]
      },
      {
        name: 'Pirojpur',
        bnName: 'পিরোজপুর',
        upazilas: [
          { name: 'Pirojpur Sadar', bnName: 'পিরোজপুর সদর', areas: ['Town Club', 'Bus Stand'] }
        ]
      },
      {
        name: 'Barguna',
        bnName: 'বরগুনা',
        upazilas: [
          { name: 'Barguna Sadar', bnName: 'বরগুনা সদর', areas: ['Launch Ghat Road', 'Sadar Road'] }
        ]
      },
      {
        name: 'Jhalokati',
        bnName: 'ঝালকাঠি',
        upazilas: [
          { name: 'Jhalokati Sadar', bnName: 'ঝালকাঠি সদর', areas: ['Monohorpur', 'Chandrakhola'] }
        ]
      }
    ]
  },
  {
    name: 'Sylhet',
    bnName: 'সিলেট বিভাগ',
    districts: [
      {
        name: 'Sylhet',
        bnName: 'সিলেট',
        upazilas: [
          { name: 'Sylhet Sadar', bnName: 'সিলেট সদর', areas: ['Zindabazar', 'Amberkhana', 'Upashahar', 'Subhanighat', 'Kumarpara'] }
        ]
      },
      {
        name: 'Moulvibazar',
        bnName: 'মৌলভীবাজার',
        upazilas: [
          { name: 'Moulvibazar Sadar', bnName: 'মৌলভীবাজার সদর', areas: ['Pashchim Para', 'Court Road', 'Chaumuhani'] }
        ]
      },
      {
        name: 'Habiganj',
        bnName: 'হবিগঞ্জ',
        upazilas: [
          { name: 'Habiganj Sadar', bnName: 'হবিগঞ্জ সদর', areas: ['GK Road', 'Shankar Prashad'] }
        ]
      },
      {
        name: 'Sunamganj',
        bnName: 'সুনামগঞ্জ',
        upazilas: [
          { name: 'Sunamganj Sadar', bnName: 'সুনামগঞ্জ সদর', areas: ['Arunodoy', 'Hossainpur'] }
        ]
      }
    ]
  },
  {
    name: 'Rangpur',
    bnName: 'রংপুর বিভাগ',
    districts: [
      {
        name: 'Rangpur',
        bnName: 'রংপুর',
        upazilas: [
          { name: 'Rangpur Sadar', bnName: 'রংপুর সদর', areas: ['Jahaz Company More', 'Station Road', 'Shapla Chattar', 'Payra Chattar'] }
        ]
      },
      {
        name: 'Dinajpur',
        bnName: 'দিনাজপুর',
        upazilas: [
          { name: 'Dinajpur Sadar', bnName: 'দিনাজপুর সদর', areas: ['Goneshtola', 'Munshipara', 'Rail Station'] }
        ]
      },
      {
        name: 'Gaibandha',
        bnName: 'গাইবান্ধা',
        upazilas: [
          { name: 'Gaibandha Sadar', bnName: 'গাইবান্ধা সদর', areas: ['DB Road', 'Station Road'] }
        ]
      },
      {
        name: 'Kurigram',
        bnName: 'কুড়িগ্রাম',
        upazilas: [
          { name: 'Kurigram Sadar', bnName: 'কুড়িগ্রাম সদর', areas: ['College More', 'Ghoshpara'] }
        ]
      },
      {
        name: 'Lalmonirhat',
        bnName: 'লালমনিরহাট',
        upazilas: [
          { name: 'Lalmonirhat Sadar', bnName: 'লালমনিরহাট সদর', areas: ['Mission More', 'Station Para'] }
        ]
      },
      {
        name: 'Nilphamari',
        bnName: 'নীলফামারী',
        upazilas: [
          { name: 'Nilphamari Sadar', bnName: 'নীলফামারী সদর', areas: ['Boro Bazar', 'Masterpara'] }
        ]
      },
      {
        name: 'Panchagarh',
        bnName: 'পঞ্চগড়',
        upazilas: [
          { name: 'Panchagarh Sadar', bnName: 'পঞ্চগড় সদর', areas: ['Dhaka Road', 'Central Bus Terminal'] }
        ]
      },
      {
        name: 'Thakurgaon',
        bnName: 'ঠাকুরগাঁও',
        upazilas: [
          { name: 'Thakurgaon Sadar', bnName: 'ঠাকুরগাঁও সদর', areas: ['Chourasta', 'Bus Stand'] }
        ]
      }
    ]
  },
  {
    name: 'Mymensingh',
    bnName: 'ময়মনসিংহ বিভাগ',
    districts: [
      {
        name: 'Mymensingh',
        bnName: 'ময়মনসিংহ',
        upazilas: [
          { name: 'Mymensingh Sadar', bnName: 'ময়মনসিংহ সদর', areas: ['Ganginar Par', 'Town Hall', 'Charpara', 'Kachari Road'] }
        ]
      },
      {
        name: 'Jamalpur',
        bnName: 'জামালপুর',
        upazilas: [
          { name: 'Jamalpur Sadar', bnName: 'জামালপুর সদর', areas: ['Doyal More', 'Bokshiganj Road'] }
        ]
      },
      {
        name: 'Netrokona',
        bnName: 'নেত্রকোণা',
        upazilas: [
          { name: 'Netrokona Sadar', bnName: 'নেত্রকোণা সদর', areas: ['Muktijoddha Road', 'Station Road'] }
        ]
      },
      {
        name: 'Sherpur',
        bnName: 'শেরপুর',
        upazilas: [
          { name: 'Sherpur Sadar', bnName: 'শেরপুর সদর', areas: ['New Market', 'Khoarpar'] }
        ]
      }
    ]
  }
];

export const INITIAL_DONORS = [
  {
    userId: 'demo_user_1',
    fullName: 'মোহাম্মদ রাফি হাসান',
    phone: '01711223344',
    bloodGroup: 'A+' as const,
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Savar',
    area: 'Ashulia',
    address: 'Ashulia Bazar, Savar, Dhaka',
    whatsapp: '01711223344',
    lastDonationDate: '2026-11-15',
    availability: 'available' as const,
    verified: true,
    contactVisibility: 'public' as const,
    createdAt: Date.now() - 86400000 * 5,
    updatedAt: Date.now() - 86400000 * 5,
  },
  {
    userId: 'demo_user_2',
    fullName: 'আব্দুল করিম',
    phone: '01822334455',
    bloodGroup: 'B+' as const,
    division: 'Chittagong',
    district: 'Chittagong',
    upazila: 'Kotwali',
    area: 'Jamal Khan',
    address: 'Jamal Khan Road, Chittagong',
    whatsapp: '01822334455',
    lastDonationDate: '2026-10-20',
    availability: 'available' as const,
    verified: true,
    contactVisibility: 'public' as const,
    createdAt: Date.now() - 86400000 * 10,
    updatedAt: Date.now() - 86400000 * 10,
  },
  {
    userId: 'demo_user_3',
    fullName: 'নাসরিন সুলতানা',
    phone: '01933445566',
    bloodGroup: 'O+' as const,
    division: 'Rajshahi',
    district: 'Rajshahi',
    upazila: 'Boalia',
    area: 'Shaheb Bazar',
    address: 'Shaheb Bazar, Rajshahi',
    whatsapp: '01933445566',
    lastDonationDate: '2026-12-01',
    availability: 'available' as const,
    verified: true,
    contactVisibility: 'public' as const,
    createdAt: Date.now() - 86400000 * 3,
    updatedAt: Date.now() - 86400000 * 3,
  },
  {
    userId: 'demo_user_4',
    fullName: 'তানভীর আহমেদ',
    phone: '01644556677',
    bloodGroup: 'AB+' as const,
    division: 'Sylhet',
    district: 'Sylhet',
    upazila: 'Sylhet Sadar',
    area: 'Zindabazar',
    address: 'Zindabazar, Sylhet',
    whatsapp: '01644556677',
    lastDonationDate: '2026-09-10',
    availability: 'available' as const,
    verified: true,
    contactVisibility: 'public' as const,
    createdAt: Date.now() - 86400000 * 15,
    updatedAt: Date.now() - 86400000 * 15,
  },
  {
    userId: 'demo_user_5',
    fullName: 'সাজ্জাদ হোসেন',
    phone: '01555667788',
    bloodGroup: 'O-' as const,
    division: 'Khulna',
    district: 'Khulna',
    upazila: 'Sonadanga',
    area: 'Nirala',
    address: 'Nirala Residential Area, Khulna',
    whatsapp: '01555667788',
    lastDonationDate: '2026-08-05',
    availability: 'available' as const,
    verified: true,
    contactVisibility: 'public' as const,
    createdAt: Date.now() - 86400000 * 20,
    updatedAt: Date.now() - 86400000 * 20,
  }
];

export const INITIAL_REQUESTS = [
  {
    requesterId: 'demo_user_1',
    requesterName: 'মোহাম্মদ রাফি হাসান',
    patientName: 'ফাতেমা বেগম (মাতা)',
    bloodGroup: 'B+' as const,
    unitsRequired: 2,
    hospitalName: 'ঢাকা মেডিকেল কলেজ হাসপাতাল',
    hospitalAddress: 'বখশীবাজার, ঢাকা',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Uttara',
    area: 'Sector 3',
    requiredDate: '2027-01-05',
    requiredTime: '10:00 AM',
    contactPhone: '01711223344',
    additionalDetails: 'অপারেশনের জন্য জরুরি ভিত্তিতে ২ ব্যাগ বি পজেটিভ (B+) রক্ত প্রয়োজন। অনুগ্রহ করে যোগাযোগ করুন।',
    priority: 'critical' as const,
    status: 'active' as const,
    createdAt: Date.now() - 3600000 * 4,
    updatedAt: Date.now() - 3600000 * 4,
  },
  {
    requesterId: 'demo_user_2',
    requesterName: 'আব্দুল করিম',
    patientName: 'রিফাত হোসেন',
    bloodGroup: 'O+' as const,
    unitsRequired: 1,
    hospitalName: 'চট্টগ্রাম মেডিকেল কলেজ',
    hospitalAddress: 'চান্দগাঁও, চট্টগ্রাম',
    division: 'Chittagong',
    district: 'Chittagong',
    upazila: 'Kotwali',
    area: 'Andorkilla',
    requiredDate: '2027-01-06',
    requiredTime: '02:00 PM',
    contactPhone: '01822334455',
    additionalDetails: 'থ্যালসেমিয়া রোগীর জন্য ১ ব্যাগ ও পজেটিভ রক্ত লাগবে।',
    priority: 'high' as const,
    status: 'active' as const,
    createdAt: Date.now() - 3600000 * 12,
    updatedAt: Date.now() - 3600000 * 12,
  }
];

export const INITIAL_COMMUNITY_MESSAGES = [
  {
    userId: 'admin_1',
    userName: 'অফিসিয়াল এডমিন রিপ্লাই',
    userRole: 'এডমিন',
    message: 'জি, আমাদের এখানে অনেক মানুষ ই থাকেন যাদের জরুরি ভিত্তিতে রক্ত প্রয়োজন তাই আমাদের ও সাধারণ মানুষের এর সুবিধার কথা চিন্তা করে আমরা এই সাইট বানিয়েছি।',
    createdAt: Date.now() - 86400000 * 2,
    reactions: { '❤️': 12, '👍': 8 },
    pinned: true,
    borderColor: '#3B82F6' // Blue
  },
  {
    userId: 'user_2',
    userName: 'শুভাকাঙ্ক্ষী বার্তা',
    userRole: 'রক্তদাতা',
    message: 'ধন্যবাদ, এত সুন্দর একটি উদ্যোগ নেওয়ার জন্য।',
    createdAt: Date.now() - 86400000 * 1,
    reactions: { '❤️': 5 },
    pinned: false,
    borderColor: '#8B5CF6' // Purple
  },
  {
    userId: 'user_3',
    userName: 'শুভাকাঙ্ক্ষী বার্তা',
    userRole: 'সদস্য',
    message: 'B+ রক্ত লাগবে ২৯ তারিখ',
    createdAt: Date.now() - 3600000 * 10,
    reactions: { '🙏': 4 },
    pinned: false,
    borderColor: '#10B981' // Green
  },
  {
    userId: 'user_4',
    userName: 'শুভাকাঙ্ক্ষী বার্তা',
    userRole: 'সদস্য',
    message: '01345721429 WhatsApp',
    createdAt: Date.now() - 3600000 * 8,
    reactions: { '📞': 7 },
    pinned: false,
    borderColor: '#F59E0B' // Orange
  },
  {
    userId: 'user_5',
    userName: 'শুভাকাঙ্ক্ষী বার্তা',
    userRole: 'সদস্য',
    message: 'মাশা-আল্লাহ',
    createdAt: Date.now() - 3600000 * 4,
    reactions: { '❤️': 15 },
    pinned: false,
    borderColor: '#EC4899' // Pink
  },
  {
    userId: 'admin_2',
    userName: 'শুভাকাঙ্ক্ষী বার্তা',
    userRole: 'সর্বশেষ বার্তা',
    message: 'Masha Allah..... Shundor uddeg',
    createdAt: Date.now() - 1800000,
    reactions: { '👏': 9, '❤️': 11 },
    pinned: true,
    borderColor: '#D90429' // Red
  }
];
