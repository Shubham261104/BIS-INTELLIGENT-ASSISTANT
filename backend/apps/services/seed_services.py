"""
Seed verified BIS Services data across the 6 statutory categories:
1. Product Certification (ISI Mark Scheme I, FMCS, Eco Mark)
2. Hallmarking Services (Gold Hallmarking, Silver Hallmarking, Jeweller Registration, AHC Recognition)
3. Compulsory Registration Scheme (CRS) (IT & Electronics CRS, Solar Photovoltaics CRS)
4. Management System Certification (QMS ISO 9001, EMS ISO 14001, FSMS ISO 22000, OHSMS ISO 45001)
5. Laboratory Services (BIS Central Laboratory Testing, Lab Recognition Scheme LRS, Sample Testing)
6. Consumer Services (BIS Care Mobile App, Consumer Grievance Redressal, Quality Awareness & Standards Clubs)
"""

import os
import sys
from pathlib import Path
import django

# Setup Django environment
BASE_DIR = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(BASE_DIR))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.services.models import BISServiceCategory, BISService

CATEGORIES_DATA = [
    {
        'name': 'Product Certification',
        'slug': 'product-certification',
        'icon': 'Award',
        'display_order': 1,
        'description': 'Product conformity assessment and ISI Mark licensing schemes for domestic and foreign manufacturers under Scheme-I and FMCS.'
    },
    {
        'name': 'Hallmarking Services',
        'slug': 'hallmarking-services',
        'icon': 'Gem',
        'display_order': 2,
        'description': 'Purity certification of gold and silver articles with 6-digit alphanumeric HUID (Hallmark Unique Identification) and jeweller registration.'
    },
    {
        'name': 'Compulsory Registration Scheme',
        'slug': 'compulsory-registration-scheme',
        'icon': 'Cpu',
        'display_order': 3,
        'description': 'Scheme-II self-declaration of conformity for notified electronic, IT goods, and solar equipment based on safety standards.'
    },
    {
        'name': 'Management System Certification',
        'slug': 'management-system-certification',
        'icon': 'Layers',
        'display_order': 4,
        'description': 'Accredited auditing and certification for international management systems including ISO 9001 (QMS), ISO 14001 (EMS), and ISO 22000.'
    },
    {
        'name': 'Laboratory Services',
        'slug': 'laboratory-services',
        'icon': 'FlaskConical',
        'display_order': 5,
        'description': 'Central, regional, and branch laboratory networks providing testing of industrial products, standard reference samples, and lab recognition.'
    },
    {
        'name': 'Consumer Services',
        'slug': 'consumer-services',
        'icon': 'Users',
        'display_order': 6,
        'description': 'Public empowerment services including the BIS Care app, HUID verification, grievance registration, and Standards Clubs in educational institutions.'
    }
]

SERVICES_DATA = [
    # ── Category 1: Product Certification ──
    {
        'name': 'Product Certification Scheme (ISI Mark Scheme-I)',
        'slug': 'product-certification-isi-mark-scheme-1',
        'category': 'Product Certification',
        'short_description': 'Grant of licence to use the standard ISI Mark on industrial and consumer goods demonstrating conformity to Indian Standards.',
        'detailed_description': 'The BIS Product Certification Scheme (Scheme-I) operates under the Bureau of Indian Standards (Conformity Assessment) Regulations, 2018. It allows domestic manufacturers to apply for a licence or certificate of conformity to use the prestigious ISI Mark. The process involves preliminary factory evaluation, verification of testing infrastructure, and independent sample testing in BIS labs.',
        'purpose': 'To provide third-party guarantee of quality, safety, and reliability of manufactured products to consumers and industrial purchasers.',
        'eligibility_criteria': 'Operating manufacturing premises with complete in-house testing equipment, quality control personnel, and compliance with the relevant Indian Standard.',
        'required_documents': [
            'Proof of establishment of manufacturing unit (Factory Licence, DIC/Udyam Registration)',
            'List of manufacturing machinery and process flow chart',
            'List of testing equipment with valid calibration certificates',
            'Layout plan of factory premises and storage facilities',
            'Consent letters from approved testing laboratories (if external testing applies)',
            'Appointment letter and qualification proof of quality control personnel'
        ],
        'application_process': [
            'Register on Manakonline (www.manakonline.in) under e-BIS portal',
            'Fill online application Form-I with standard-specific Scheme of Inspection and Testing (SIT)',
            'Upload mandatory documents and pay non-refundable application fee',
            'Factory audit conducted by BIS certification officers',
            'Drawal of independent counter-samples for testing in BIS accredited lab',
            'Scrutiny of test report and grant of licence upon compliance'
        ],
        'fee_information': 'Application fee ₹1,000; Factory audit fee ₹7,000 per man-day; Minimum marking fee varies per product (e.g. ₹40,000 - ₹1,00,000/year). Concession available for Micro & Small Enterprises (20% to 50%).',
        'processing_time': '30 to 60 Business Days',
        'target_audience': 'Manufacturers',
        'official_source_url': 'https://www.manakonline.in/MANAK/productCert.jsp',
        'icon': 'Award',
        'is_featured': True,
        'important_guidelines': 'Use of ISI mark without a valid BIS licence is a cognizable offence under Section 29 of the BIS Act, 2016 punishable with imprisonment or fine up to ₹5 Lakhs.',
        'faqs': [
            {'question': 'Is ISI mark mandatory for all products?', 'answer': 'ISI mark is mandatory for products covered under Quality Control Orders (QCOs) issued by Central Ministries. For other products, it is voluntary.'},
            {'question': 'Can a brand owner without a factory apply?', 'answer': 'No, the BIS licence is granted only to the actual manufacturer having manufacturing and testing facilities at the premises.'}
        ]
    },
    {
        'name': 'Foreign Manufacturers Certification Scheme (FMCS)',
        'slug': 'foreign-manufacturers-certification-scheme-fmcs',
        'category': 'Product Certification',
        'short_description': 'Certification scheme enabling overseas manufacturers to use the ISI mark on goods exported to India.',
        'detailed_description': 'Operating since 2000 under Scheme-I of BIS (Conformity Assessment) Regulations, FMCS grants licences to overseas manufacturing units. Foreign manufacturers must nominate an Authorized Indian Representative (AIR) residing in India who acts as an agent on their behalf.',
        'purpose': 'Ensuring imported goods into India meet prescribed safety, health, and environmental Indian Standards.',
        'eligibility_criteria': 'Overseas manufacturing location with valid local manufacturing permit, in-house testing facilities conforming to the relevant Indian Standard, and appointment of a resident Indian citizen or Indian corporate entity as AIR.',
        'required_documents': [
            'Nomination letter appointing Authorized Indian Representative (AIR)',
            'Manufacturing licence issued by local government authority in host country',
            'Process flow chart and machinery layout',
            'Testing equipment list with calibration records',
            'Undertaking for Performance Bank Guarantee (PBG) of USD 10,000'
        ],
        'application_process': [
            'Submit online application through FMCS portal on manakonline.in',
            'Physical submission of hardcopy dossier along with application fee',
            'BIS technical evaluation and factory inspection by BIS auditor team',
            'Testing of drawn factory samples in India-based BIS laboratories',
            'Submission of Performance Bank Guarantee and execution of Agreement',
            'Issuance of CM/L licence grant'
        ],
        'fee_information': 'Application fee USD 1,000; Factory inspection charges USD 3,000 to USD 5,000 plus auditor travel expenses; Annual minimum marking fee according to product category.',
        'processing_time': '90 to 180 Business Days',
        'target_audience': 'Importers',
        'official_source_url': 'https://www.bis.gov.in/index.php/fmcs/',
        'icon': 'Globe',
        'is_featured': True,
        'important_guidelines': 'Nominated AIR must be an Indian resident legally responsible for all compliance, product liability, and interactions with BIS.',
        'faqs': [
            {'question': 'Can a foreign trader or distributor hold FMCS licence?', 'answer': 'No, only the actual overseas production facility is eligible for an FMCS licence.'}
        ]
    },
    {
        'name': 'ECO Mark Scheme',
        'slug': 'eco-mark-scheme',
        'category': 'Product Certification',
        'short_description': 'Labeling scheme for environment-friendly products meeting both Indian Standards quality and ecological criteria.',
        'detailed_description': 'Administered by BIS in association with the Ministry of Environment, Forest and Climate Change (MoEFCC), the ECO Mark is awarded to products that produce minimal environmental harm through manufacture, usage, and disposal.',
        'purpose': 'Promoting environmentally sustainable consumption and motivating industries to adopt cleaner production technologies.',
        'eligibility_criteria': 'Must hold a valid BIS Product Certification (ISI Mark) licence and comply with specified ecological criteria notified by MoEFCC.',
        'required_documents': [
            'Valid BIS ISI Mark licence documentation',
            'Environmental clearance or Consent to Operate from State Pollution Control Board (SPCB)',
            'Proof of raw material biodegradability and absence of banned heavy metals',
            'Energy audit and water consumption data'
        ],
        'application_process': [
            'Apply via Manakonline under ECO Mark provisions',
            'Submit eco-compliance verification documentation',
            'Evaluation of environmental criteria alongside standard safety checks',
            'Grant of ECO logo alongside standard ISI mark'
        ],
        'fee_information': 'Additional nominal fee of ₹5,000 per year over regular ISI mark certification fees.',
        'processing_time': '45 to 60 Business Days',
        'target_audience': 'Manufacturers',
        'official_source_url': 'https://www.bis.gov.in/index.php/eco-mark-scheme/',
        'icon': 'Leaf',
        'is_featured': False,
        'important_guidelines': 'Product packaging must utilize recyclable or biodegradable packaging materials.',
        'faqs': [
            {'question': 'Can a product get ECO mark without ISI mark?', 'answer': 'No, basic quality compliance via ISI certification is a prerequisite.'}
        ]
    },

    # ── Category 2: Hallmarking Services ──
    {
        'name': 'Gold Jewellery Hallmarking Scheme',
        'slug': 'gold-jewellery-hallmarking-scheme',
        'category': 'Hallmarking Services',
        'short_description': 'Mandatory purity certification of gold jewelry articles marked with BIS Logo, Purity in Carats & Fineness, and 6-digit HUID.',
        'detailed_description': 'Under the Bureau of Indian Standards (Hallmarking) Regulations, 2018, gold hallmarking is mandatory in notified districts of India. Each piece of hallmarked gold jewelry carries three distinct symbols: BIS Logo, purity/fineness (e.g. 22K916, 18K750, 14K585), and a 6-digit alphanumeric Hallmark Unique Identification (HUID) code.',
        'purpose': 'To protect consumers against adulteration and under-karatage of gold jewelry and ensure retail transparency.',
        'eligibility_criteria': 'Any jeweler, retail merchant, or manufacturer dealing in gold jewelry or artifacts.',
        'required_documents': [
            'GST Registration Certificate of all outlet premises',
            'Proof of business establishment (Udyam, Shop & Establishment, or Partnership deed)',
            'PAN card of enterprise and authorized signatory',
            'Premises ownership or rent agreement'
        ],
        'application_process': [
            'Register online on the BIS Hallmarking Portal (www.manakonline.in)',
            'Submit business details, outlet address, and GSTIN',
            'Zero registration fee applies (government waived registration fee to ease business)',
            'Instant automatic generation of Certificate of Registration',
            'Jeweler submits gold jewelry to BIS-recognized Assaying and Hallmarking Centres (AHC)',
            'Laser engraving of 3 marks including 6-digit HUID code'
        ],
        'fee_information': 'Jeweller registration is free of fee. Hallmarking fee per gold article paid to AHC is ₹45 (plus applicable GST).',
        'processing_time': 'Instant Registration; 4-6 hours for article testing at AHC',
        'target_audience': 'Businesses',
        'official_source_url': 'https://www.manakonline.in/MANAK/hallmarking.jsp',
        'icon': 'Gem',
        'is_featured': True,
        'important_guidelines': 'Selling non-hallmarked gold jewelry in mandatory notified districts is a violation of Section 15 of BIS Act, 2016.',
        'faqs': [
            {'question': 'What is HUID?', 'answer': 'Hallmark Unique Identification is a unique 6-digit alphanumeric code laser engraved on every single piece of jewelry at the AHC.'},
            {'question': 'Can a consumer verify the HUID code?', 'answer': 'Yes! Any consumer can download the BIS Care App and verify the HUID to see jeweller name, AHC registration, date of hallmarking, and article type.'}
        ]
    },
    {
        'name': 'Silver Jewellery Hallmarking Scheme',
        'slug': 'silver-jewellery-hallmarking-scheme',
        'category': 'Hallmarking Services',
        'short_description': 'Quality and fineness certification for silver jewelry and artifacts under IS 2112.',
        'detailed_description': 'Voluntary hallmarking scheme for silver articles and jewelry. Identifies fineness grades including 990, 925 (Sterling Silver), 900, 835, and 800 with standard BIS hallmark and unique marking.',
        'purpose': 'Assurance of genuine silver purity to consumers and prevention of nickel or lead alloy substitution.',
        'eligibility_criteria': 'Jewelers, silver manufacturers, and retailers engaged in selling silver articles.',
        'required_documents': [
            'GST Registration Certificate',
            'Proof of establishment / Trade license',
            'Identity proof of proprietor or directors'
        ],
        'application_process': [
            'Online application on Manakonline Hallmarking portal',
            'Select silver category registration',
            'Send silver lots to recognized AHC with fire assay / XRF testing',
            'Marking applied upon clearing purity criteria'
        ],
        'fee_information': 'Jeweller registration is free. Hallmarking charge is ₹35 per silver article (plus GST) paid to recognized AHC.',
        'processing_time': 'Instant online registration; 1 day for batch hallmarking',
        'target_audience': 'Businesses',
        'official_source_url': 'https://www.manakonline.in/MANAK/hallmarking.jsp',
        'icon': 'ShieldCheck',
        'is_featured': False,
        'important_guidelines': 'Silver articles marked with 925 must maintain a minimum silver content of 92.5% strictly verified by wet chemical / titration assay.',
        'faqs': [
            {'question': 'Is silver hallmarking compulsory?', 'answer': 'Currently silver hallmarking is voluntary, unlike gold which is mandatory in designated districts.'}
        ]
    },
    {
        'name': 'Recognition of Assaying and Hallmarking Centres (AHC)',
        'slug': 'recognition-of-assaying-and-hallmarking-centres-ahc',
        'category': 'Hallmarking Services',
        'short_description': 'Accreditation and statutory recognition of third-party assaying laboratories performing gold/silver purity testing.',
        'detailed_description': 'BIS grants recognition to Assaying and Hallmarking Centres (AHCs) that have the required infrastructure (XRF, Fire Assay cupellation furnace, micro-balances, laser engraving machines) and qualified assayers conforming to IS 15820.',
        'purpose': 'To maintain high-precision, tamper-proof third-party testing infrastructure across India for the hallmarking ecosystem.',
        'eligibility_criteria': 'Commercial testing entities meeting IS 15820 requirements, with adequate security, CCTV recording, fire assay facilities, and NABL accreditation.',
        'required_documents': [
            'NABL accreditation certificate under ISO/IEC 17025',
            'Equipment calibration reports for micro-balances and cupellation furnaces',
            'Staff qualification certificates and assayer competence reports',
            'Site plan, vault security details, and 24x7 CCTV backup arrangement'
        ],
        'application_process': [
            'Submit application on e-BIS AHC portal',
            'Pre-assessment and documentation review by BIS technical committee',
            'Onsite assessment of precision instrumentation and trial heat tests',
            'Grant of recognition certificate for 3 years'
        ],
        'fee_information': 'Application fee ₹10,000; Recognition fee ₹30,000; Annual audit fees apply.',
        'processing_time': '60 to 90 Business Days',
        'target_audience': 'Businesses',
        'official_source_url': 'https://www.bis.gov.in/hallmarking/ahc/',
        'icon': 'Building2',
        'is_featured': False,
        'important_guidelines': 'AHCs are subjected to blind audits and off-the-shelf testing. Failure of accuracy leads to immediate suspension of portal access.',
        'faqs': [
            {'question': 'What testing method is used for gold purity?', 'answer': 'Fire Assay (Cupellation method) as per IS 1418 is the conclusive statutory method used by recognized AHCs.'}
        ]
    },

    # ── Category 3: Compulsory Registration Scheme (CRS) ──
    {
        'name': 'Compulsory Registration Scheme for Electronics & IT Goods (CRS)',
        'slug': 'crs-electronics-it-goods',
        'category': 'Compulsory Registration Scheme',
        'short_description': 'Self-declaration of conformity scheme under Scheme-II for notified IT products, laptops, mobile phones, batteries, and LED lights.',
        'detailed_description': 'Administered under BIS (Conformity Assessment) Regulations, 2018 (Scheme II), CRS was initiated with the Ministry of Electronics and Information Technology (MeitY). Manufacturers register products based on self-declaration of conformity after testing in BIS-recognized laboratories in India.',
        'purpose': 'Preventing substandard and hazardous electronics from entering the Indian market while streamlining certification without mandatory factory inspection.',
        'eligibility_criteria': 'Original Equipment Manufacturers (OEMs) of notified products (domestic or foreign). Must test sample products in a BIS-recognized Indian laboratory.',
        'required_documents': [
            'Test report from a BIS-recognized Indian laboratory (not older than 90 days)',
            'Brand/Trademark authorization letter if brand is different from manufacturer',
            'Factory business licence in English translation',
            'Undertaking for compliance and letter of appointment of Authorized Indian Representative (AIR) for foreign applicants'
        ],
        'application_process': [
            'Generate test request online and send samples to a BIS-recognized lab in India',
            'Receive valid BIS test report from lab directly uploaded on portal',
            'Register on CRS portal (www.crsbis.in) within 90 days of test report date',
            'Submit online application along with statutory documents and processing fee',
            'BIS scrutiny and grant of Registration number (R-XXXXXXXX)'
        ],
        'fee_information': 'Application fee ₹1,000; Processing fee ₹50,000 per application per brand; Surveillance fee ₹20,000.',
        'processing_time': '15 to 20 Business Days',
        'target_audience': 'Manufacturers',
        'official_source_url': 'https://www.crsbis.in/BIS/',
        'icon': 'Cpu',
        'is_featured': True,
        'important_guidelines': 'All products must print the standard registration mark featuring the BIS logo, phrase "Self Declaration - Conforming to IS ...", and the Registration number.',
        'faqs': [
            {'question': 'Does CRS require factory inspection by BIS?', 'answer': 'No. CRS is based on Self Declaration of Conformity (Scheme-II), so preliminary factory inspection is not mandatory.'},
            {'question': 'Can test reports from overseas labs be accepted?', 'answer': 'No. Tests must be conducted exclusively in BIS-recognized labs located in India.'}
        ]
    },
    {
        'name': 'Solar Photovoltaics & Inverters Registration (CRS)',
        'slug': 'solar-photovoltaics-inverters-registration-crs',
        'category': 'Compulsory Registration Scheme',
        'short_description': 'Compulsory quality registration for solar PV modules, grid-tie inverters, and storage batteries notified by MNRE.',
        'detailed_description': 'Enforced under the Solar Photovoltaics, Systems, Devices and Components Goods (Requirements for Compulsory Registration) Order by the Ministry of New and Renewable Energy (MNRE) and BIS.',
        'purpose': 'Ensuring safety, structural durability, electrical efficiency, and 25-year reliability of solar equipment deployed in Indian installations.',
        'eligibility_criteria': 'Manufacturers of crystalline silicon terrestrial PV modules (IS 14286), thin-film modules, utility power converters, and solar batteries.',
        'required_documents': [
            'Accredited test report from MNRE/BIS recognized test lab',
            'Bill of Materials (BOM) including solar cell suppliers and encapsulation sheets',
            'Manufacturing licence & factory layout',
            'Quality manual and warranty declaration (min 10-25 years as per standard)'
        ],
        'application_process': [
            'Submit prototype samples to recognized solar testing labs (e.g. NISE, UL, TUV)',
            'Undergo endurance, thermal cycling, and damp-heat testing',
            'Submit online registration on crsbis.in with laboratory report',
            'Receive R-number and register on MNRE ALMM (Approved List of Module Manufacturers)'
        ],
        'fee_information': 'BIS processing fee ₹50,000 per model family. Lab testing charges vary by module size.',
        'processing_time': '30 to 45 Business Days (post test report)',
        'target_audience': 'Manufacturers',
        'official_source_url': 'https://www.crsbis.in/BIS/solar-pv.do',
        'icon': 'Sun',
        'is_featured': False,
        'important_guidelines': 'Solar projects subsidized or commissioned under central/state government tenders strictly mandate BIS-registered modules.',
        'faqs': [
            {'question': 'What standards apply to crystalline PV modules?', 'answer': 'IS 14286 / IEC 61215 for design qualification and IS/IEC 61730-1 & 2 for safety qualification.'}
        ]
    },

    # ── Category 4: Management System Certification ──
    {
        'name': 'Quality Management Systems (QMS) Certification - ISO 9001',
        'slug': 'qms-certification-iso-9001',
        'category': 'Management System Certification',
        'short_description': 'Accredited certification of organizational quality management processes conforming to IS/ISO 9001:2015.',
        'detailed_description': 'BIS operates the Management Systems Certification Scheme (MSCS) accredited by the National Accreditation Board for Certification Bodies (NABCB). The QMS scheme evaluates an organization ability to consistently provide products and services that meet customer and applicable statutory requirements.',
        'purpose': 'Enhancing organizational customer satisfaction, streamlined operations, and global trade competitiveness.',
        'eligibility_criteria': 'Any industrial enterprise, service provider, corporate entity, or government agency with an active documented quality management system in place for at least 3 months.',
        'required_documents': [
            'Quality Manual and documented Quality Policy',
            'Process interaction matrix and standard operating procedures (SOPs)',
            'Internal audit records and Management Review Meeting (MRM) minutes',
            'Statutory operating licenses (Factory license, environmental consent)'
        ],
        'application_process': [
            'Submit application Form MSC-1 on Manakonline portal',
            'Stage-1 Audit: Adequacy audit of quality documentation by BIS auditors',
            'Stage-2 Audit: Onsite comprehensive implementation assessment',
            'Resolution of non-conformities (NCs) if raised during audit',
            'Recommendation and grant of 3-year certification with surveillance audits'
        ],
        'fee_information': 'Application fee ₹15,000; Assessment fee ₹12,000 per auditor per day; Annual licence fee ₹15,000 to ₹30,000 based on organization size.',
        'processing_time': '45 to 60 Business Days',
        'target_audience': 'Businesses',
        'official_source_url': 'https://www.bis.gov.in/management-system-certification/',
        'icon': 'Layers',
        'is_featured': True,
        'important_guidelines': 'Certificates are issued for a 3-year term subject to successful mandatory annual surveillance audits.',
        'faqs': [
            {'question': 'Can small service companies get ISO 9001 from BIS?', 'answer': 'Yes, BIS certifies both manufacturing and service sector organizations regardless of size.'}
        ]
    },
    {
        'name': 'Environmental Management Systems (EMS) - ISO 14001',
        'slug': 'ems-certification-iso-14001',
        'category': 'Management System Certification',
        'short_description': 'Certification for structured environmental impact minimization conforming to IS/ISO 14001:2015.',
        'detailed_description': 'BIS EMS certification helps organizations identify, manage, monitor, and control their environmental issues in a holistic manner, addressing resource conservation, waste management, and regulatory compliance.',
        'purpose': 'Assisting companies in reducing ecological footprint, resource efficiency, and ensuring rigorous environmental statutory compliance.',
        'eligibility_criteria': 'Organizations with an implemented environmental policy, aspect-impact identification, and compliance with national pollution control norms.',
        'required_documents': [
            'Environmental aspect and impact register',
            'Consent to Establish (CTE) and Consent to Operate (CTO) from State PCB',
            'Emergency preparedness and response plan',
            'Internal audit records and compliance evaluation registers'
        ],
        'application_process': [
            'Online application through Manakonline MSCS module',
            'Documentation review by qualified environmental auditor',
            'Onsite assessment of emission controls, effluent treatment, and waste disposal',
            'Verification of corrective actions and certification award'
        ],
        'fee_information': 'Application fee ₹15,000; Audit fee ₹12,000 per man-day; Concessions for MSMEs.',
        'processing_time': '45 to 60 Business Days',
        'target_audience': 'Businesses',
        'official_source_url': 'https://www.bis.gov.in/management-system-certification/ems/',
        'icon': 'Leaf',
        'is_featured': False,
        'important_guidelines': 'Audits verify actual compliance records with Central and State Pollution Control Boards.',
        'faqs': [
            {'question': 'How long is the certificate valid?', 'answer': 'Valid for three years with yearly surveillance audits.'}
        ]
    },
    {
        'name': 'Food Safety Management Systems (FSMS) - ISO 22000',
        'slug': 'fsms-certification-iso-22000',
        'category': 'Management System Certification',
        'short_description': 'Certification for food chain organizations implementing HACCP principles and IS/ISO 22000:2018.',
        'detailed_description': 'Integrates Hazard Analysis and Critical Control Points (HACCP) with prerequisite programs (PRPs) to ensure food safety throughout the food supply chain up to consumer consumption.',
        'purpose': 'Guaranteeing prevention of physical, chemical, and microbiological hazards in food production and distribution.',
        'eligibility_criteria': 'Food processing, packaging, catering, or agricultural handling businesses possessing valid FSSAI central/state licences.',
        'required_documents': [
            'FSSAI Licence',
            'HACCP food safety plan and hazard identification charts',
            'Prerequisite Program (PRP) documentation (pest control, sanitation)',
            'Water testing reports and raw material verification logs'
        ],
        'application_process': [
            'Submit application on BIS portal with food safety manual',
            'Preliminary document evaluation and hygiene review',
            'Onsite audit covering processing lines, storage, and traceability',
            'Grant of FSMS certification'
        ],
        'fee_information': 'Application fee ₹15,000; Per day audit fees apply based on processing complexity.',
        'processing_time': '45 to 75 Business Days',
        'target_audience': 'Manufacturers',
        'official_source_url': 'https://www.bis.gov.in/management-system-certification/fsms/',
        'icon': 'UtensilsCrossed',
        'is_featured': False,
        'important_guidelines': 'Demonstrated traceability of raw materials and immediate recall drill mechanisms are verified during audits.',
        'faqs': [
            {'question': 'Does this replace FSSAI license?', 'answer': 'No, FSSAI is a legal statutory mandate, while BIS ISO 22000 is an advanced international quality benchmark.'}
        ]
    },

    # ── Category 5: Laboratory Services ──
    {
        'name': 'BIS Laboratory Testing Network Services',
        'slug': 'bis-laboratory-testing-network-services',
        'category': 'Laboratory Services',
        'short_description': 'High-precision chemical, electrical, mechanical, and microbiological testing at Central and Regional BIS labs.',
        'detailed_description': 'BIS operates a nationwide network of testing laboratories comprising the Central Laboratory at Sahibabad (Ghaziabad), 4 Regional Laboratories (Mumbai, Kolkata, Chennai, Chandigarh), and 3 Branch Laboratories. Equipped with sophisticated state-of-the-art analytical instruments (ICP-MS, GC-MS, HPLC, High Voltage test gear).',
        'purpose': 'Testing conformity of product samples against Indian Standards for licence grant, market surveillance, and enforcement.',
        'eligibility_criteria': 'Available to BIS licensees, applicants for certification, government enforcement agencies, and organized consumer groups.',
        'required_documents': [
            'Sample forwarding letter or online Test Request Form (TRF)',
            'Product technical datasheet and declared batch number',
            'Required testing parameters specification'
        ],
        'application_process': [
            'Generate test sample request via LIMS (Laboratory Information Management System)',
            'Deliver sealed counter-samples to the designated Regional or Central lab',
            'Testing performed according to prescribed Indian Standard test methods',
            'Digitally signed test report issued through LIMS portal'
        ],
        'fee_information': 'Test fees published in the official BIS Test Fee Schedule (varies from ₹1,500 for basic physical tests to ₹50,000+ for complex electrical endurance tests).',
        'processing_time': '10 to 30 Business Days (dependent on test standard endurance cycles)',
        'target_audience': 'Manufacturers',
        'official_source_url': 'https://www.bis.gov.in/laboratory-services/',
        'icon': 'FlaskConical',
        'is_featured': True,
        'important_guidelines': 'Samples must be securely packed and sealed according to standard-specific sampling instructions.',
        'faqs': [
            {'question': 'Can a private individual get a market product tested?', 'answer': 'Yes, consumers can request testing of suspected substandard products through BIS Consumer Affairs division.'}
        ]
    },
    {
        'name': 'Laboratory Recognition Scheme (LRS)',
        'slug': 'laboratory-recognition-scheme-lrs',
        'category': 'Laboratory Services',
        'short_description': 'Statutory recognition of private, academic, and commercial testing laboratories conforming to ISO/IEC 17025.',
        'detailed_description': 'To supplement in-house testing capacity, BIS recognizes external commercial and government laboratories under the BIS Laboratory Recognition Scheme (LRS). Recognized laboratories can test samples of products covered under BIS certification schemes.',
        'purpose': 'Expanding India national testing capacity for compliance assessment under Quality Control Orders.',
        'eligibility_criteria': 'Accreditation by NABL as per ISO/IEC 17025 in relevant disciplines (Chemical, Mechanical, Electrical, Electronics, Biological) and complete test setup for specific Indian Standards.',
        'required_documents': [
            'Valid NABL accreditation certificate and approved scope of accreditation',
            'Equipment calibration reports traceable to NPL (National Physical Laboratory)',
            'Proficiency Testing (PT) and Inter-Laboratory Comparison (ILC) reports',
            'Organizational independence and confidentiality undertakings'
        ],
        'application_process': [
            'Apply online on BIS LRS portal with NABL scope',
            'Technical evaluation of lab equipment and personnel competence',
            'Onsite assessment by joint technical team',
            'Signing of agreement and notification of recognition on BIS portal'
        ],
        'fee_information': 'Application fee ₹20,000; Recognition fee ₹50,000 for 3 years; Surveillance and renewal fees apply.',
        'processing_time': '60 to 90 Business Days',
        'target_audience': 'Businesses',
        'official_source_url': 'https://www.bis.gov.in/laboratory-services/laboratory-recognition-scheme/',
        'icon': 'Microscope',
        'is_featured': False,
        'important_guidelines': 'Recognized laboratories are strictly barred from assisting manufacturers in product design or consultancy.',
        'faqs': [
            {'question': 'Is NABL accreditation sufficient for testing BIS samples?', 'answer': 'No, the lab must additionally hold formal BIS LRS recognition for the specific Indian Standard.'}
        ]
    },

    # ── Category 6: Consumer Services ──
    {
        'name': 'BIS Care Mobile Application',
        'slug': 'bis-care-mobile-application',
        'category': 'Consumer Services',
        'short_description': 'Official citizen smartphone app to verify ISI mark, check HUID gold authenticity, and lodge consumer complaints instantly.',
        'detailed_description': 'The BIS Care App is a digital public utility app developed by the Bureau of Indian Standards for Android and iOS. It empowers citizens to verify the authenticity of ISI marks, CRS registration numbers, and 6-digit Hallmark Unique Identification (HUID) codes on gold jewelry before purchasing.',
        'purpose': 'Direct consumer empowerment, fraud prevention, and real-time public verification of statutory quality marks.',
        'eligibility_criteria': 'Available freely to all citizens, consumers, and purchasers across India.',
        'required_documents': [
            'No documents required. Free mobile number OTP registration.'
        ],
        'application_process': [
            'Download BIS Care from Google Play Store or Apple App Store',
            'One-time registration using Indian mobile number and Name',
            'Select "Verify Licence Details" for ISI / CRS verification',
            'Select "Verify HUID" and enter 6-digit alphanumeric code printed on jewelry',
            'Instantly view jeweller details, registration date, purity, and article type',
            'Select "Lodge Complaint" if product quality or marking is fraudulent'
        ],
        'fee_information': '100% Free of Cost. No charges for download or verification.',
        'processing_time': 'Instant Real-time Verification',
        'target_audience': 'Consumers',
        'official_source_url': 'https://play.google.com/store/apps/details?id=com.bis.mobileapp',
        'icon': 'Smartphone',
        'is_featured': True,
        'important_guidelines': 'Always verify the 6-digit HUID code before making payment at any jewelry store.',
        'faqs': [
            {'question': 'Can I report a fake ISI mark on the app?', 'answer': 'Yes, you can take a photo of the product with its details and upload a geotagged complaint directly.'},
            {'question': 'Does the app work without internet?', 'answer': 'An active internet connection is needed to query the live BIS national database.'}
        ]
    },
    {
        'name': 'Consumer Grievance Redressal & Enforcement',
        'slug': 'consumer-grievance-redressal-enforcement',
        'category': 'Consumer Services',
        'short_description': 'Official portal and mechanism for reporting counterfeit ISI goods, misleading quality claims, and hallmarking fraud.',
        'detailed_description': 'The Consumer Affairs Department of BIS investigates grievances regarding quality of ISI-marked products, misuse of BIS marks, and substandard hallmarking. When complaints are substantiated, BIS conducts search and seizure raids, and the manufacturer or seller can be prosecuted in court.',
        'purpose': 'Protecting consumer rights, penalizing counterfeiters, and upholding standards enforcement.',
        'eligibility_criteria': 'Any consumer who has purchased a certified product that failed to meet standard quality, or discovered counterfeit marks.',
        'required_documents': [
            'Purchase invoice or retail bill',
            'Clear photographs of product, packaging, and marking',
            'Brief description of defect or complaint'
        ],
        'application_process': [
            'Submit complaint on BIS Care App or via Manakonline Consumer Portal',
            'Acknowledgment and unique complaint tracking number generated',
            'BIS investigation officer contacts complainant and investigates the manufacturer',
            'Testing of sample at BIS lab if necessary',
            'Resolution, replacement, or enforcement action under BIS Act, 2016'
        ],
        'fee_information': 'Free of charge for consumers.',
        'processing_time': '15 to 30 Business Days for grievance resolution',
        'target_audience': 'Consumers',
        'official_source_url': 'https://www.services.bis.gov.in/php/BIS_2.0/bisconnect/complaints/',
        'icon': 'AlertCircle',
        'is_featured': False,
        'important_guidelines': 'Complainants must retain the defective product sample and invoice as evidence for legal proceedings.',
        'faqs': [
            {'question': 'Can a consumer get compensation for defective ISI goods?', 'answer': 'Under BIS guidelines, the licensee is required to replace the defective goods or refund the price.'}
        ]
    },
    {
        'name': 'Standards Clubs in Educational Institutions',
        'slug': 'standards-clubs-educational-institutions',
        'category': 'Consumer Services',
        'short_description': 'Nationwide initiative establishing student clubs in schools and colleges to foster quality consciousness and scientific temper.',
        'detailed_description': 'To inculcate quality and standards awareness among the youth, BIS supports Standards Clubs in high schools, engineering colleges, and universities across India. BIS provides financial grants of ₹10,000 for establishing each club, funds student learning trips to labs, and organizes science & standards competitions.',
        'purpose': 'Nurturing future quality ambassadors and building understanding of standards in everyday life.',
        'eligibility_criteria': 'Recognized schools (classes IX to XII) and colleges/polytechnics with dedicated science or engineering streams.',
        'required_documents': [
            'Institution registration and affiliation certificate',
            'Nomination of a dedicated teacher / professor as Club Mentor',
            'Student member roster (minimum 15-20 students)'
        ],
        'application_process': [
            'School/college applies through BIS Branch Office or portal',
            'MOU signed with BIS regional authority',
            'Grant disbursed to institution for club activities',
            'Annual calendar of standards quizzes, industrial visits, and writing competitions'
        ],
        'fee_information': 'Free for institutions. BIS provides financial assistance grants.',
        'processing_time': '15 to 30 Business Days',
        'target_audience': 'Students',
        'official_source_url': 'https://www.bis.gov.in/standards-promotion/standards-clubs/',
        'icon': 'GraduationCap',
        'is_featured': False,
        'important_guidelines': 'Grants must be utilized for designated educational events, seminars, and standards project competitions.',
        'faqs': [
            {'question': 'Who can be a member of a Standards Club?', 'answer': 'Students of classes IX to XII in schools, or undergraduate engineering and science students.'}
        ]
    }
]


def seed_services():
    print("🌱 Seeding BIS Service Categories...")
    category_map = {}
    for cat_data in CATEGORIES_DATA:
        cat, created = BISServiceCategory.objects.update_or_create(
            slug=cat_data['slug'],
            defaults=cat_data
        )
        category_map[cat.name] = cat
        status_str = "Created" if created else "Updated"
        print(f"  [{status_str}] Category: {cat.name}")

    print("\n🌱 Seeding BIS Services...")
    created_count = 0
    updated_count = 0
    for s_data in SERVICES_DATA:
        cat_name = s_data['category']
        cat_obj = category_map.get(cat_name)

        defaults = dict(s_data)
        defaults['category_ref'] = cat_obj
        defaults['publication_status'] = 'PUBLISHED'
        defaults['verification_status'] = 'Verified Official BIS Service'

        service, created = BISService.objects.update_or_create(
            name=s_data['name'],
            defaults=defaults
        )
        if created:
            created_count += 1
            print(f"  [Created] {service.name} ({service.category})")
        else:
            updated_count += 1
            print(f"  [Updated] {service.name} ({service.category})")

    total_cats = BISServiceCategory.objects.count()
    total_services = BISService.objects.count()
    print(f"\n✅ Seeding complete!")
    print(f"   Categories: {total_cats}")
    print(f"   Services: {total_services} (Created: {created_count}, Updated: {updated_count})")


if __name__ == '__main__':
    seed_services()
