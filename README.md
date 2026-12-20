# Princezna a cesta na zámek

Malovaná hra do prohlížeče, pro mobil i počítač. Hráč obleče princeznu a dovede ji přes tři logické úkoly na zámek.

**Hrát:** https://xmkrejc33.github.io/princezna-na-zamek/

1. **Rozbitý most:** doplň obrázky, které v řadě chybí.
2. **Převozník:** převez lišku, zajíčka a mrkev přes jezero.
3. **Zámecká brána:** obrázkové sudoku 4 × 4.

Princezna a oblečky jsou vystřižené z ruční kresby `Princezna_s_oblecky.jpg`. Ostatní obrázky kreslí hra sama ve stejném stylu.

## Pro úpravy

Hra nepotřebuje žádnou instalaci, stačí otevřít `index.html`.

- `js/game.js`: obrazovky a úkoly
- `js/art.js`: dokreslené obrázky a pozadí
- `js/doll.js`: seznam oblečků a jejich umístění na princezně
- `js/sketch.js`: kreslení fixou a pastelkou
- `tools/vystrihni.py`: vystřižení oblečků ze skenu (Python, Pillow, SciPy)

Po odeslání změn do větve `main` se hra na webu sama aktualizuje.

Písmo Patrick Hand je pod licencí SIL OFL (`fonts/OFL.txt`).
