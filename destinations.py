"""Validate URLs controlled by the website's account and billing configuration."""

import re
from urllib.parse import parse_qs, unquote, urlsplit

KARSTATION_HOSTS = frozenset({'karstation.com', 'www.karstation.com'})
GOOGLE_HOSTS = frozenset({'accounts.google.com'})
PLAY_HOSTS = frozenset({'play.google.com'})
SOCIAL_HOSTS = frozenset({'www.facebook.com', 'www.linkedin.com'})
INSPECTION_AUTHORITY_HOSTS = frozenset({
    'www.gov.uk',
    'road-safety.transport.ec.europa.eu',
    'web.erl2.gov.lk',
    'vehicleinspection.nzta.govt.nz',
    'onemotoring.lta.gov.sg',
    'www.service.nsw.gov.au',
    'qr.dmv.ca.gov',
})
PUBLIC_LINK_HOSTS = KARSTATION_HOSTS | GOOGLE_HOSTS | PLAY_HOSTS | SOCIAL_HOSTS | INSPECTION_AUTHORITY_HOSTS

_INVALID_URL_CHARACTERS = re.compile(r'[\x00-\x20\x7f\\]')
_INVALID_ESCAPES = re.compile(r'%(?![0-9a-fA-F]{2})')
_INVALID_DECODED_CHARACTERS = re.compile(r'[\x00-\x1f\x7f\\]')


def validate_destination(url, *, hosts, label):
    """Accept an HTTPS URL on an exact host or an empty, unavailable route."""
    if url == '':
        return url
    if not isinstance(url, str):
        raise ValueError(f'{label} must be a string')
    if (
        _INVALID_URL_CHARACTERS.search(url)
        or _INVALID_ESCAPES.search(url)
        or _INVALID_DECODED_CHARACTERS.search(unquote(url))
    ):
        raise ValueError(f'{label} contains invalid URL characters')
    try:
        parts = urlsplit(url)
    except ValueError as error:
        raise ValueError(f'{label} has an invalid URL') from error
    if parts.scheme != 'https' or parts.netloc.lower() not in hosts:
        raise ValueError(f'{label} must use HTTPS on an approved host with no credentials or port')
    return url


def validate_play_listing(url):
    validate_destination(url, hosts=PLAY_HOSTS, label='Google Play listing')
    if not url:
        return

    parts = urlsplit(url)
    package_ids = parse_qs(parts.query).get('id', [])
    if (parts.path != '/store/apps/details' or len(package_ids) != 1
            or not re.fullmatch(r'[A-Za-z][A-Za-z0-9_]*(?:\.[A-Za-z][A-Za-z0-9_]*)+', package_ids[0])):
        raise ValueError('Google Play listing must point to a specific Android app')
