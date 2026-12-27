(function () {
  const esc = s => s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const KW = 'alignas|alignof|and|and_eq|asm|auto|bitand|bitor|bool|break|case|catch|char|char8_t|char16_t|char32_t|class|compl|concept|const|consteval|constexpr|constinit|const_cast|continue|co_await|co_return|co_yield|decltype|default|delete|do|double|dynamic_cast|else|enum|explicit|export|extern|false|float|for|friend|goto|if|inline|int|long|mutable|namespace|new|noexcept|not|not_eq|nullptr|operator|or|or_eq|private|protected|public|register|reinterpret_cast|requires|return|short|signed|sizeof|static|static_assert|static_cast|struct|switch|template|this|thread_local|throw|true|try|typedef|typeid|typename|union|unsigned|using|virtual|void|volatile|wchar_t|while|xor|xor_eq';

  const re = new RegExp(
    '(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)' +
    '|(R"\\([\\s\\S]*?\\)"|"(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\')' +
    '|(^[ \\t]*#[a-zA-Z_]\\w*)' +
    '|(\\b(?:0x[0-9a-fA-F]+|\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?[fFlLuU]*)\\b)' +
    '|(\\b(?:' + KW + ')\\b)',
    'gm'
  );

  function highlight(src) {
    let out = '';
    let last = 0;
    let m;
    re.lastIndex = 0;

    while ((m = re.exec(src))) {
      if (m.index > last) {
        out += esc(src.slice(last, m.index));
      }

      const [full, com, str, pre, num, word] = m;

      if (com) out += '<span class="c">' + esc(full) + '</span>';
      else if (str) out += '<span class="s">' + esc(full) + '</span>';
      else if (pre) out += '<span class="p">' + esc(full) + '</span>';
      else if (num) out += '<span class="n">' + esc(full) + '</span>';
      else if (word) out += '<span class="k">' + esc(full) + '</span>';
      else out += esc(full);

      last = re.lastIndex;
    }

    if (last < src.length) {
      out += esc(src.slice(last));
    }

    return out;
  }

  window.JokeViewer = {
    async load(codeEl, src) {
      codeEl.textContent = 'Loading...';
      try {
        const res = await fetch(src, { cache: 'no-store' });
        if (!res.ok) throw new Error(String(res.status));
        const text = await res.text();
        codeEl.dataset.raw = text;
        codeEl.innerHTML = highlight(text);
      } catch (e) {
        codeEl.textContent = '加载失败：' + src;
      }
    }
  };
})();
