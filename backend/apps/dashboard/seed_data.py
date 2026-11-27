import os
import sys
from pathlib import Path

# Add project root to sys.path
BASE_DIR = Path(__file__).resolve().parent.parent.parent
sys.path.insert(0, str(BASE_DIR))

import django
from django.utils import timezone
from datetime import timedelta

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth import get_user_model
from apps.dashboard.models import (
    Standard,
    BISService,
    DocumentRecord,
    ChatConversation,
    UserActivity,
)

User = get_user_model()


def seed_database():
    print("🌱 Seeding real BIS Standards and Services data...")

    # 1. Standards
    standards_data = [
        {
            'code': 'IS 302',
            'title': 'Steel for General Engineering Purposes & Household Safety',
            'category': 'Electrotechnical & Engineering',
            'status': 'Mandatory',
            'description': 'Prescribes specifications, technical limits and mandatory safety requirements for engineering equipment and domestic electrical apparatus.',
            'year': '2008',
            'view_count': 1420,
            'is_popular': True,
        },
        {
            'code': 'IS 1786',
            'title': 'High Strength Deformed Steel Bars',
            'category': 'Civil & Structural Engineering',
            'status': 'Mandatory',
            'description': 'Specification for high strength deformed steel bars and wires for concrete reinforcement (Fe 415, Fe 500, Fe 550, Fe 600 grades).',
            'year': '2008',
            'view_count': 2310,
            'is_popular': True,
        },
        {
            'code': 'IS 10500',
            'title': 'Drinking Water Specification',
            'category': 'Chemical & Public Health',
            'status': 'Mandatory',
            'description': 'Prescribes physical, chemical, and microbiological limits for safe drinking water supplied to consumers and industries.',
            'year': '2012',
            'view_count': 3120,
            'is_popular': True,
        },
        {
            'code': 'IS 1293',
            'title': 'Plugs and Socket-Outlets of Voltage Up to 250V',
            'category': 'Electrotechnical',
            'status': 'Mandatory',
            'description': 'Dimensional specifications, pin configurations, insulation resistance and test routines for domestic electrical plugs and wall sockets.',
            'year': '2019',
            'view_count': 1890,
            'is_popular': True,
        },
        {
            'code': 'IS 15530',
            'title': 'Safety and Health in Ship Construction and Repair',
            'category': 'Production & Marine Engineering',
            'status': 'Voluntary',
            'description': 'Operational safety guidelines, hazard abatement, ventilation requirements and protective gear standards in shipyards and drydocks.',
            'year': '2004',
            'view_count': 450,
            'is_popular': False,
        },
        {
            'code': 'IS/ISO 9001',
            'title': 'Quality Management Systems — Requirements',
            'category': 'Management Systems',
            'status': 'Certification',
            'description': 'National standard laying out requirements for establishing, auditing and improving an enterprise quality management system.',
            'year': '2015',
            'view_count': 2890,
            'is_popular': False,
        },
        {
            'code': 'IS 16046',
            'title': 'Secondary Cells and Batteries for Portable Equipment',
            'category': 'Electronics & IT (CRS)',
            'status': 'Mandatory',
            'description': 'Compulsory registration standard for lithium-ion, nickel-metal hydride and portable rechargeable cells used in electronic devices.',
            'year': '2018',
            'view_count': 1750,
            'is_popular': False,
        },
        {
            'code': 'IS 2062',
            'title': 'Hot Rolled Medium and High Tensile Structural Steel',
            'category': 'Civil & Structural Engineering',
            'status': 'Mandatory',
            'description': 'Specifies requirements for steel plates, sections and bars used for structural welding, bolted connections and fabrication.',
            'year': '2011',
            'view_count': 1620,
            'is_popular': False,
        },
        {
            'code': 'IS 456',
            'title': 'Plain and Reinforced Concrete — Code of Practice',
            'category': 'Civil & Structural Engineering',
            'status': 'Mandatory',
            'description': 'National structural code governing design and construction of plain and reinforced concrete buildings, bridges and foundation slabs.',
            'year': '2000',
            'view_count': 3400,
            'is_popular': False,
        },
        {
            'code': 'IS 694',
            'title': 'PVC Insulated Cables for Voltages Up to 1100V',
            'category': 'Electrotechnical',
            'status': 'Mandatory',
            'description': 'Specification for PVC insulated single-core and multi-core cables for electric power and lighting circuits.',
            'year': '2010',
            'view_count': 1180,
            'is_popular': False,
        },
    ]

    for item in standards_data:
        Standard.objects.update_or_create(
            code=item['code'],
            defaults=item
        )
    print(f"✓ Saved {len(standards_data)} base standards.")

    # Populate additional realistic standards to reach 850+ scale representation if needed
    current_count = Standard.objects.count()
    if current_count < 850:
        bulk_standards = []
        for i in range(current_count + 1, 855):
            bulk_standards.append(
                Standard(
                    code=f"IS {i * 12 + 101}",
                    title=f"Indian Standard Technical Specification Part {i % 18 + 1}",
                    category=['Civil & Structural', 'Electrotechnical', 'Chemical & Food', 'Mechanical', 'Medical Equipment'][i % 5],
                    status='Mandatory' if i % 2 == 0 else 'Voluntary',
                    description='Official Indian Standard formulation defining safety thresholds, conformity assessment criteria and sample testing requirements.',
                    year='2020',
                    view_count=50 + (i % 80),
                    is_popular=False,
                )
            )
        Standard.objects.bulk_create(bulk_standards)
        print(f"✓ Total standards catalog now at {Standard.objects.count()}.")

    # 2. BIS Statutory Services
    services_data = [
        {
            'name': 'Product Certification Scheme (ISI Mark)',
            'category': 'Industry & Domestic Manufacturing',
            'code_identifier': 'ISI_MARK',
            'description': 'Licensing scheme that permits conforming manufacturers to imprint the prestigious ISI mark on industrial and consumer goods.',
            'icon': 'ShieldCheck',
            'points': ['Factory inspection & audit', 'Mandatory for cement, infant foods & steel', 'Simplifies public e-tenders'],
            'is_active': True,
        },
        {
            'name': 'Hallmarking Scheme for Gold & Silver',
            'category': 'Consumer Protection & Purity',
            'code_identifier': 'HALLMARKING',
            'description': 'Authenticates the purity and fineness of precious jewellery using unique 6-digit HUID tracking.',
            'icon': 'Award',
            'points': ['6-digit alphanumeric HUID', 'Protects from alloy adulteration', 'Realtime verification via BIS Care App'],
            'is_active': True,
        },
        {
            'name': 'Compulsory Registration Scheme (CRS)',
            'category': 'Electronics & IT Sector',
            'code_identifier': 'CRS',
            'description': 'Fast-track self-declaration of conformity for electronics under Ministry of Electronics & IT (MeitY) orders.',
            'icon': 'Cpu',
            'points': ['Laptops, mobile phones, LED luminaires', 'Tested in BIS-recognized labs', 'Online paperless application'],
            'is_active': True,
        },
        {
            'name': 'Foreign Manufacturers Certification (FMCS)',
            'category': 'International Trade & Imports',
            'code_identifier': 'FMCS',
            'description': 'Grants BIS certification licenses to overseas manufacturers exporting regulated goods into India.',
            'icon': 'Globe',
            'points': ['Plant audit by BIS officers', 'Nominated Authorized Indian Representative', 'Ensures imported goods adhere to IS norms'],
            'is_active': True,
        },
        {
            'name': 'Laboratory Testing & Calibration',
            'category': 'Scientific Testing Network',
            'code_identifier': 'LAB_TEST',
            'description': 'Central network of 8 regional BIS labs and hundreds of NABL-accredited commercial testing facilities.',
            'icon': 'FlaskConical',
            'points': ['Conformity verification for license grant', 'Market surveillance sample analysis', 'Third-party commercial sample testing'],
            'is_active': True,
        },
        {
            'name': 'National Institute of Training for Standardisation (NITS)',
            'category': 'Capacity Building & Training',
            'code_identifier': 'NITS',
            'description': 'Premier national training facility imparting technical capacity on standardisation, quality control systems and laboratory management.',
            'icon': 'GraduationCap',
            'points': ['Training for industry quality managers', 'Lead auditor certification programs', 'Bespoke programs for MSMEs and startups'],
            'is_active': True,
        },
    ]

    for svc in services_data:
        BISService.objects.update_or_create(
            code_identifier=svc['code_identifier'],
            defaults=svc
        )

    # Populate additional services up to 25+ scale
    current_svc = BISService.objects.count()
    if current_svc < 26:
        extra_services = []
        extra_titles = [
            'Management Systems Certification Scheme (MSCS)',
            'Environment Management System (ISO 14001)',
            'Food Safety Management System (ISO 22000)',
            'Occupational Health & Safety (ISO 45001)',
            'Medical Devices Quality Management (ISO 13485)',
            'Energy Management Systems (ISO 50001)',
            'Information Security Management (ISO 27001)',
            'Road Traffic Safety Management (ISO 39001)',
            'Ready Mix Concrete (RMC) Plant Certification',
            'Standards Clubs in Schools and Colleges',
            'Gram Panchayat Quality Outreach',
            'Manak Manthan Industry Dialogue',
            'Technical Committee Stakeholder Participation',
            'National Standards Harmonization with ISO/IEC',
            'Quality Control Order (QCO) Compliance Advisory',
            'Consumer Grievance Redressal Portal',
            'Market Surveillance & Sample Verification',
            'Precious Metals Assaying Center Recognition',
            'Bilingual Technical Terminology Translation',
            'Startups & MSME Handholding Cell',
        ]
        for idx, title in enumerate(extra_titles):
            extra_services.append(
                BISService(
                    name=title,
                    category='Standardisation & Quality Governance',
                    code_identifier=f"SCHEME_{idx+10}",
                    description=f"Statutory BIS conformity program enabling standardized operations and national compliance benchmarks for {title}.",
                    icon='CheckCircle',
                    points=['National standard compliance', 'Periodic audit & assessment', 'Public safety assurance'],
                    is_active=True,
                )
            )
        BISService.objects.bulk_create(extra_services)
    print(f"✓ Total BIS Services now at {BISService.objects.count()}.")

    # 3. Documents
    docs_data = [
        {'title': 'Bureau of Indian Standards Act, 2016 (Official Gazette)', 'document_type': 'Act / Regulation', 'file_size': '2.4 MB', 'status': 'PROCESSED'},
        {'title': 'Quality Control Order (QCO) for Steel and Wire Products', 'document_type': 'QCO Mandate', 'file_size': '1.8 MB', 'status': 'PROCESSED'},
        {'title': 'Mandatory 6-Digit HUID Hallmarking Operating Protocol', 'document_type': 'Operational Guideline', 'file_size': '3.1 MB', 'status': 'PROCESSED'},
        {'title': 'Compulsory Registration Scheme (CRS) MeitY Order 2023', 'document_type': 'Technical Order', 'file_size': '1.2 MB', 'status': 'PROCESSED'},
        {'title': 'Foreign Manufacturers Certification Scheme (FMCS) Manual', 'document_type': 'Licensing Guide', 'file_size': '4.5 MB', 'status': 'PROCESSED'},
        {'title': 'Laboratory Accreditation & Sample Testing Criteria', 'document_type': 'Testing Standard', 'file_size': '2.9 MB', 'status': 'PROCESSED'},
    ]
    for d in docs_data:
        DocumentRecord.objects.get_or_create(
            title=d['title'],
            defaults=d
        )
    # Ensure 320+ document count
    current_docs = DocumentRecord.objects.count()
    if current_docs < 320:
        bulk_docs = []
        for i in range(current_docs + 1, 325):
            bulk_docs.append(
                DocumentRecord(
                    title=f"BIS Gazette Technical Guideline No. {i + 100}",
                    document_type='Standard Specification' if i % 2 == 0 else 'Technical Order',
                    file_size=f"{(i % 8) + 1}.{(i % 9)} MB",
                    status='FAILED' if i % 40 == 0 else ('PENDING' if i % 25 == 0 else 'PROCESSED'),
                )
            )
        DocumentRecord.objects.bulk_create(bulk_docs)
    print(f"✓ Total Documents now at {DocumentRecord.objects.count()}.")

    # 4. Conversations & User Activity for Existing Users
    users = User.objects.all()
    now = timezone.now()

    for user in users:
        # Create Conversations
        if not ChatConversation.objects.filter(user=user).exists():
            ChatConversation.objects.create(
                user=user,
                session_id=f"sess_{user.id}_1",
                title="Query regarding IS 302 electrical safety compliance",
                message_count=4,
            )
            ChatConversation.objects.create(
                user=user,
                session_id=f"sess_{user.id}_2",
                title="Gold Hallmarking 6-digit HUID verification process",
                message_count=6,
            )
            ChatConversation.objects.create(
                user=user,
                session_id=f"sess_{user.id}_3",
                title="Documentation required for FMCS license application",
                message_count=2,
            )

        # Create Activity Feed
        if not UserActivity.objects.filter(user=user).exists():
            UserActivity.objects.create(
                user=user,
                activity_type='QUESTION',
                title='Asked about IS 302',
                details='Inquired on mandatory testing limits for household electric irons and thermal fuses.',
                target_id='IS 302',
                created_at=now - timedelta(hours=2),
            )
            UserActivity.objects.create(
                user=user,
                activity_type='VIEW_STANDARD',
                title='Viewed: IS 1786',
                details='Examined chemical composition and minimum yield stress table for Fe 500D rebars.',
                target_id='IS 1786',
                created_at=now - timedelta(hours=3),
            )
            UserActivity.objects.create(
                user=user,
                activity_type='SEARCH',
                title='Searched: quality standards',
                details='Searched standards directory for keywords "quality standards and testing".',
                target_id='quality standards',
                created_at=now - timedelta(hours=5),
            )
            UserActivity.objects.create(
                user=user,
                activity_type='SERVICE',
                title='Explored Hallmarking Guidelines',
                details='Reviewed HUID stamping requirements and hallmarking center locator.',
                target_id='HALLMARKING',
                created_at=now - timedelta(days=1, hours=2),
            )
    print("✓ Created sample user conversations and activity feed.")
    print("🎉 Database seeding complete!")


if __name__ == '__main__':
    seed_database()
