"""Lossless media build for a disposable copy of the site. Requires Pillow."""
import argparse
import base64
import hashlib
import io
import json
from pathlib import Path
import re
import struct
import zlib

from PIL import Image


def digest(b):
    return hashlib.sha256(b).hexdigest()


def chunks(data):
    offset = 8
    while offset < len(data):
        size = int.from_bytes(data[offset:offset+4], 'big')
        piece = data[offset:offset+size+12]
        if len(piece) != size + 12 or zlib.crc32(piece[4:-4]) != int.from_bytes(piece[-4:], 'big'):
            raise ValueError('Invalid PNG chunk')
        yield piece[4:8], piece
        offset += size + 12


def packed_png(original):
    """Only IDAT boundaries and zlib coding may differ, including on hidden pixels."""
    pieces = list(chunks(original))
    if any(key == b'acTL' for key, _ in pieces):
        return original
    stream = b''.join(p[8:-4] for k, p in pieces if k == b'IDAT')
    raw = zlib.decompress(stream)
    compressed = min(stream, zlib.compress(raw, 9), key=len)
    if zlib.decompress(compressed) != raw:
        raise ValueError('Filtered PNG bytes changed')
    payload = b'IDAT' + compressed
    replacement = struct.pack('>I', len(compressed)) + payload + struct.pack('>I', zlib.crc32(payload))
    buf = bytearray(original[:8])
    for key, piece in pieces:
        if key == b'IDAT':
            buf.extend(replacement)
            replacement = b''
        else:
            buf.extend(piece)
    return bytes(buf) if len(buf) < len(original) else original


def check(original, result):
    with Image.open(io.BytesIO(original)) as a, Image.open(io.BytesIO(result)) as b:
        if a.size != b.size or a.mode != b.mode or a.format != b.format or a.n_frames != b.n_frames:
            raise ValueError('Image format, dimensions or frame count changed')
        for n in range(a.n_frames):
            a.seek(n)
            b.seek(n)
            if a.convert('RGBA').tobytes() != b.convert('RGBA').tobytes() or a.info != b.info:
                raise ValueError('RGBA or metadata mismatch')
        return dict(width=a.width, height=a.height, frames=a.n_frames,
                    changed_pixels=0, max_channel_difference=0, metadata_equal=True)


def optimize(directory):
    root = Path(directory).resolve()
    if root == Path(__file__).resolve().parents[1] or (root / '.git').exists():
        raise ValueError('Only run on a generated build directory')
    media = root / 'media'
    media.mkdir(exist_ok=True)
    records = []
    objects = {}
    changed = {}
    for path in sorted(root.rglob('*.png')):
        name = path.relative_to(root).as_posix()
        before = path.read_bytes()
        after = packed_png(before)
        record = check(before, after)
        if before != after:
            path.write_bytes(after)
        records.append(dict(path=name, sha256_before=digest(before), sha256_after=digest(after),
                            before=len(before), after=len(after), **record))

    pattern = re.compile(rb'data:image/webp;base64,([A-Za-z0-9+/]+=*)(?=")')
    for path in [root / 'encyclopedia-v2.2.html', *sorted(root.glob('cauldron-art-*.json'))]:
        if not path.exists():
            continue
        original = path.read_bytes()
        refs = []

        def extract(match):
            raw = base64.b64decode(match[1], validate=True)
            if not (raw.startswith(b'RIFF') and raw[8:12] == b'WEBP'):
                raise ValueError('Expected WebP')
            name = digest(raw) + '.webp'
            file = media / name
            if not file.exists():
                file.write_bytes(raw)
            target = file.read_bytes()
            if target != raw:
                raise ValueError('Binary content changed')
            if name not in objects:
                objects[name] = dict(size=len(raw), **check(raw, target))
            refs.append(name)
            return ('./media/' + name).encode()

        if path.suffix == '.html':
            # The reader builds only the current spread. Keep at most two neighbouring
            # spreads warm to avoid a blank face during the 780 ms page turn.
            if b'const assets=[' not in original or b'function sides(n)' not in original:
                continue
            marker = b'sheet.replaceChildren(side(page,false),side(page,true));fit();'
            updated = pattern.sub(extract, original)
            if refs and updated.count(marker) == 1:
                updated = updated.replace(marker, marker + b'warmNeighbours(page);')
                updated = updated.replace(b'function sides(n)', b'''
const nearby=new Map();
function warmNeighbours(p){
 const keep=new Set();
 for(const n of [p-1,p+1])if(n>=0&&n<=14){
   for(const side of sides(n))if(side)keep.add(assets[side[0]].src);
 }
 for(const src of nearby.keys())if(!keep.has(src))nearby.delete(src);
 for(const src of keep)if(!nearby.has(src)){
   const img=new Image();img.decoding='async';img.fetchPriority='low';
   img.src=src;nearby.set(src,img);
 }
}
function sides(n)''', 1)
        else:
            # The original renderer resolves ./ paths against its own script URL,
            # even in the lab iframe. Do not rewrite unknown data structures.
            data = json.loads(original)
            if not isinstance(data, dict) or not all(isinstance(v, str) and
                    v.startswith('data:image/webp;base64,') for v in data.values()):
                continue
            updated = pattern.sub(extract, original)
            if len(refs) != len(data) or json.loads(updated).keys() != data.keys():
                raise ValueError('Unexpected cauldron manifest')
        if refs:
            path.write_bytes(updated)
            changed[path.name] = dict(before=len(original), after=len(updated), refs=refs)

    # Keep professor-pack intact. The game validates the data URL schema also
    # when importing legacy files, and persists the same format in IndexedDB.
    saved = (sum(r['before']-r['after'] for r in records + list(changed.values()))
             - sum(o['size'] for o in objects.values()))
    return dict(png=records, containers=changed, media=objects, bytes_saved=saved)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path)
    parser.add_argument('--report', type=Path)
    args = parser.parse_args()
    report = optimize(args.directory)
    if args.report:
        args.report.write_text(json.dumps(report, indent=2), encoding='utf-8')
    print('PNG checked:', len(report['png']), 'WebP extracted:', len(report['media']),
          'bytes saved:', report['bytes_saved'])
