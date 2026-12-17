#!/usr/bin/env python3
"""원본 외부 이미지를 assets/img/ 로컬 경로로 일괄 다운로드하는 스크립트."""
from pathlib import Path
import urllib.request

ROOT = Path(__file__).resolve().parent.parent
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"

IMAGES = [
    ("https://static.wixstatic.com/media/65aec5_9ea483a1bb664d3db49682f847154f78~mv2.png", "assets/img/logo.png"),
    ("https://os.korea.ac.kr/wp-content/uploads/2020/08/rnd_04.jpg", "assets/img/director-chuck-yoo.jpg"),
    ("https://static.wixstatic.com/media/65aec5_84e91cd3fd7c4d83a47c4946e17d9b9c~mv2.png", "assets/img/project-xsailor.png"),
    ("https://static.wixstatic.com/media/65aec5_b3089ffe03e440d1af2b797b8da989ea~mv2.png", "assets/img/project-stella.png"),
    ("https://static.wixstatic.com/media/65aec5_050ae04d959d4045b3e3914bff02565c~mv2.png", "assets/img/project-libera.png"),
    ("https://static.wixstatic.com/media/65aec5_d5f994d6a64943f9b90ca42f9e841e48~mv2.jpg", "assets/img/member-yd-chung.jpg"),
    ("https://static.wixstatic.com/media/65aec5_62eff59a69e24233b797aeb934508707~mv2.jpg", "assets/img/member-jb-hur.jpg"),
    ("https://static.wixstatic.com/media/65aec5_17242ac7716a4acdb24bfac66edc1501~mv2.png", "assets/img/member-wk-jeong.png"),
    ("https://static.wixstatic.com/media/65aec5_0530ade957fc4c4286d6dc14d99a056d~mv2.jpg", "assets/img/member-ds-lim.jpg"),
    ("https://static.wixstatic.com/media/65aec5_a14b1f0100504d0ca93d562529845fef~mv2.jpg", "assets/img/member-ej-lee.jpg"),
    ("https://static.wixstatic.com/media/65aec5_8d56fd1879e14ca1bf1e4d3ea26e8be2~mv2.png", "assets/img/member-dh-lee.png")
]

def main():
    (ROOT / "assets" / "img").mkdir(parents=True, exist_ok=True)
    for url, rel_path in IMAGES:
        dest = ROOT / rel_path
        print(f"Downloading {rel_path} ...")
        req = urllib.request.Request(url, headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=30) as resp:
            dest.write_bytes(resp.read())
    print(f"완료: 총 {len(IMAGES)}개 이미지가 assets/img/ 에 저장되었습니다.")

if __name__ == "__main__":
    main()
