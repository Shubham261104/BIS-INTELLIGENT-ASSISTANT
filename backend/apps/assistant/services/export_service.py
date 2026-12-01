"""
Export service — generates PDF and plain-text exports of conversations.
Only exports conversations belonging to the authenticated user.
Never includes system prompts or API keys.
"""
import io
import logging
from datetime import datetime

logger = logging.getLogger(__name__)


def export_conversation_txt(conversation, messages) -> bytes:
    """Return plain-text bytes of the conversation."""
    lines = []
    lines.append("=" * 60)
    lines.append(f"BIS Intelligent Assistant — Conversation Export")
    lines.append(f"Title   : {conversation.title}")
    lines.append(f"Date    : {conversation.created_at.strftime('%d %B %Y, %I:%M %p IST')}")
    lines.append(f"Language: {'Hindi' if conversation.language == 'hi' else 'English'}")
    lines.append("=" * 60)
    lines.append("")

    for msg in messages:
        role_label = "You" if msg.role == "user" else "BIS Assistant"
        lines.append(f"[{role_label}]")
        lines.append(msg.content)

        if msg.role == "assistant" and msg.sources:
            lines.append("")
            lines.append("Sources:")
            for src in msg.sources:
                page_info = f"Page {src.get('page_start', '?')}" + (
                    f"–{src.get('page_end')}" if src.get('page_end') else ""
                )
                lines.append(f"  • {src.get('document_title', 'Document')} ({page_info})")

        lines.append("")
        lines.append("-" * 40)
        lines.append("")

    lines.append("Powered by BIS Intelligent Assistant | Based on authentic BIS documents")
    return "\n".join(lines).encode("utf-8")


def export_conversation_pdf(conversation, messages) -> bytes:
    """
    Return PDF bytes of the conversation using reportlab.
    Falls back to a simple text-based PDF if reportlab is unavailable.
    """
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.units import cm
        from reportlab.lib import colors
        from reportlab.platypus import (
            SimpleDocTemplate, Paragraph, Spacer, HRFlowable, Table, TableStyle
        )
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.enums import TA_LEFT, TA_CENTER

        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer, pagesize=A4,
            leftMargin=2 * cm, rightMargin=2 * cm,
            topMargin=2 * cm, bottomMargin=2 * cm
        )
        styles = getSampleStyleSheet()
        story = []

        # Colour palette
        NAVY = colors.HexColor('#022A68')
        ROYAL = colors.HexColor('#0B57D0')
        LIGHT_BG = colors.HexColor('#F0F5FD')

        title_style = ParagraphStyle(
            'BISTitle', parent=styles['Title'],
            textColor=NAVY, fontSize=16, spaceAfter=4
        )
        sub_style = ParagraphStyle(
            'BISSub', parent=styles['Normal'],
            textColor=colors.gray, fontSize=9, spaceAfter=12
        )
        user_style = ParagraphStyle(
            'UserMsg', parent=styles['Normal'],
            textColor=ROYAL, fontSize=10, fontName='Helvetica-Bold',
            spaceAfter=4
        )
        ai_style = ParagraphStyle(
            'AIMsg', parent=styles['Normal'],
            textColor=colors.black, fontSize=10, spaceAfter=6, leading=14
        )
        source_style = ParagraphStyle(
            'SrcStyle', parent=styles['Normal'],
            textColor=colors.gray, fontSize=8, leftIndent=12
        )

        # Header
        story.append(Paragraph("BIS Intelligent Assistant", title_style))
        story.append(Paragraph("Bureau of Indian Standards — Conversation Export", sub_style))
        story.append(HRFlowable(width="100%", thickness=1, color=NAVY))
        story.append(Spacer(1, 0.3 * cm))

        meta_data = [
            ['Title', conversation.title],
            ['Date', conversation.created_at.strftime('%d %B %Y, %I:%M %p IST')],
            ['Language', 'Hindi' if conversation.language == 'hi' else 'English'],
        ]
        meta_table = Table(meta_data, colWidths=[3 * cm, 13 * cm])
        meta_table.setStyle(TableStyle([
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 9),
            ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 3),
        ]))
        story.append(meta_table)
        story.append(Spacer(1, 0.4 * cm))
        story.append(HRFlowable(width="100%", thickness=0.5, color=colors.lightgrey))
        story.append(Spacer(1, 0.3 * cm))

        for msg in messages:
            if msg.role == 'user':
                story.append(Paragraph("You:", user_style))
                story.append(Paragraph(msg.content[:1000], ai_style))
            else:
                story.append(Paragraph("BIS Assistant:", user_style))
                content_safe = msg.content[:2000].replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
                story.append(Paragraph(content_safe, ai_style))

                if msg.sources:
                    story.append(Paragraph("Sources:", source_style))
                    for src in msg.sources:
                        page_info = f"Page {src.get('page_start', '?')}"
                        if src.get('page_end'):
                            page_info += f"–{src.get('page_end')}"
                        src_text = f"• {src.get('document_title', 'Document')} ({page_info})"
                        story.append(Paragraph(src_text, source_style))

            story.append(Spacer(1, 0.3 * cm))
            story.append(HRFlowable(width="100%", thickness=0.3, color=colors.lightgrey))
            story.append(Spacer(1, 0.2 * cm))

        story.append(Spacer(1, 0.5 * cm))
        story.append(Paragraph(
            "Powered by BIS Intelligent Assistant | Based on authentic BIS documents",
            ParagraphStyle('Footer', parent=styles['Normal'], textColor=colors.gray,
                           fontSize=8, alignment=TA_CENTER)
        ))

        doc.build(story)
        return buffer.getvalue()

    except ImportError:
        logger.warning("reportlab not installed; falling back to plain-text PDF wrapper.")
        txt = export_conversation_txt(conversation, messages)
        return txt  # Return plain text bytes, caller will set content type accordingly
