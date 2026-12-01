"""
Recommendation service — returns actual DB standards and services filtered by industry.
Never invents data. Falls back gracefully when insufficient records exist.
"""
import logging
from typing import Dict, Any, List

logger = logging.getLogger(__name__)

INDUSTRY_KEYWORD_MAP = {
    'electronics': ['electronic', 'electrical', 'crs', 'crs', 'wires', 'cables', 'appliance', 'iec'],
    'food': ['food', 'drinking water', 'agricultural', 'milk', 'grain', 'packaged'],
    'construction': ['steel', 'cement', 'concrete', 'building', 'reinforcement', 'brick', 'pipe'],
    'textiles': ['textile', 'fabric', 'yarn', 'cloth', 'garment', 'fibre'],
    'chemicals': ['chemical', 'paint', 'coating', 'solvent', 'fertilizer'],
    'manufacturing': ['manufacturing', 'machinery', 'industrial', 'engineering'],
    'consumer': ['consumer', 'household', 'product', 'safety', 'isi'],
    'jewellery': ['jewellery', 'hallmark', 'gold', 'silver', 'huid', 'hallmarking'],
    'automotive': ['automotive', 'vehicle', 'automobile', 'tyre', 'fuel'],
    'other': [],
}

INDUSTRY_WHY = {
    'electronics': 'Required for CRS (Compulsory Registration Scheme) compliance under MeitY.',
    'food': 'Ensures safety and quality standards for food products sold in India.',
    'construction': 'Mandatory quality benchmarks for construction materials used in infrastructure.',
    'textiles': 'Quality assurance for textile and apparel products in the Indian market.',
    'chemicals': 'Safety and performance standards for chemical products.',
    'manufacturing': 'Industrial quality and safety standards for manufactured goods.',
    'consumer': 'ISI Mark requirements for consumer safety in the Indian market.',
    'jewellery': 'BIS Hallmarking is mandatory for gold jewellery sold in India.',
    'automotive': 'Quality and safety standards for automotive components in India.',
    'other': 'General BIS standards applicable to your industry.',
}


def get_recommendations(industry: str) -> Dict[str, Any]:
    """
    Fetch actual standards and services from the DB relevant to the given industry.
    Returns empty lists (never fabricated data) when insufficient records exist.
    """
    from apps.standards.models import IndianStandard
    from apps.services.models import BISService

    keywords = INDUSTRY_KEYWORD_MAP.get(industry, [])
    why = INDUSTRY_WHY.get(industry, 'BIS standards relevant to your selected industry.')

    standards = []
    services = []

    if keywords:
        from django.db.models import Q
        q = Q()
        for kw in keywords:
            q |= Q(title__icontains=kw) | Q(description__icontains=kw) | Q(category__icontains=kw)

        std_qs = IndianStandard.objects.filter(q).order_by('-created_at')[:6]
        for s in std_qs:
            standards.append({
                'id': s.id,
                'is_number': s.is_number,
                'title': s.title,
                'category': s.category,
                'status': s.status,
                'description': (s.description or '')[:200],
                'why': why,
            })

        svc_q = Q()
        for kw in keywords:
            svc_q |= Q(name__icontains=kw) | Q(short_description__icontains=kw) | Q(detailed_description__icontains=kw) | Q(category__icontains=kw)

        svc_qs = BISService.objects.filter(svc_q).order_by('-created_at')[:4]
        for sv in svc_qs:
            services.append({
                'id': sv.id,
                'name': sv.name,
                'category': sv.category,
                'description': (sv.short_description or sv.detailed_description or '')[:200],
                'why': why,
            })
    else:
        # 'other' — return top N generic records
        std_qs = IndianStandard.objects.order_by('-created_at')[:4]
        for s in std_qs:
            standards.append({
                'id': s.id,
                'is_number': s.is_number,
                'title': s.title,
                'category': s.category,
                'status': s.status,
                'description': (s.description or '')[:200],
                'why': 'General BIS standard relevant to most industries.',
            })

        svc_qs = BISService.objects.order_by('-created_at')[:3]
        for sv in svc_qs:
            services.append({
                'id': sv.id,
                'name': sv.name,
                'category': sv.category,
                'description': (sv.short_description or sv.detailed_description or '')[:200],
                'why': 'General BIS service applicable to most industries.',
            })

    has_data = bool(standards or services)
    message = '' if has_data else (
        'No specific standards or services found in the database for your selected industry. '
        'Please browse the Standards and Services sections for more information.'
    )

    return {
        'industry': industry,
        'standards': standards,
        'services': services,
        'has_data': has_data,
        'message': message,
    }
