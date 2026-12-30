import CopyrightYear from "@/components/CopyrightYear";
import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="am-footer">
      <div className="am-footer-inner">
        <div>
          &copy; <CopyrightYear /> bitz.is-a.dev. Handcrafted in India. All rights reserved.
        </div>
        <div className="am-footer-links">
          <a href="https://github.com/bitzzdev" target="_blank" rel="noreferrer">Repos</a>
          <Link href="/xeh">XEH</Link>
          <a href="/license" target="_blank" rel="noreferrer">Dev License (DPCL-1.0)</a>
          <a href="/licensepublic" target="_blank" rel="noreferrer">Dev Public License (DPPL-1)</a>
          <Link href="/gallery">Gallery</Link>
          <Link href="/writings">Writings</Link>
          <a href="https://github.com/bitzzdev" target="_blank" rel="noreferrer">GitHub</a>
          <a href="https://gitlab.com/bitzzdev" target="_blank" rel="noreferrer">GitLab</a>
          <a href="https://modrinth.com/user/bitzzdev" target="_blank" rel="noreferrer">Modrinth</a>
          <a href="https://ko-fi.com/bitzzdev" target="_blank" rel="noreferrer">Ko-fi</a>
          <a href="https://www.reddit.com/user/bitzzdev/" target="_blank" rel="noreferrer">Reddit</a>
          <a href="https://x.com/bitzzdev" target="_blank" rel="noreferrer">X (Twitter)</a>
          <a href="https://www.linkedin.com/in/bitzzdev/" target="_blank" rel="noreferrer">LinkedIn</a>
          <a href="https://orcid.org/0009-0004-2013-2999" target="_blank" rel="noreferrer">ORCID</a>
          <a href="mailto:bitzzdev@gmail.com">Email</a>
          <a href="https://instagram.com/bitzzdev" target="_blank" rel="noreferrer">Instagram</a>
          <a href="https://www.threads.com/@bitzzdev" target="_blank" rel="noreferrer">Threads</a>
          <a href="https://bitzzdev.substack.com" target="_blank" rel="noreferrer">Substack</a>
          <Link href="/#top">Top &uarr;</Link>
        </div>
      </div>
    </footer>
  );
}
