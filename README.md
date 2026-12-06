# Campaign Icons

Original pixel-art icons for D&D 5e spells: 661 of them, one design per spell, coloured by damage type or element.

Pixel-art portraits for 155 species (D&D sourcebooks and World of Warcraft races), one bust per species or variant.

## Use

As GM: **Game Settings > Configure Settings > Campaign Icons > Apply icons**. Every spell and species that matches gets its icon. This covers world items, items on actors, and Item compendiums. Each item's previous icon is saved, and **Restore icons** puts it back.

You can also run it from a macro: `game.modules.get("campaign-icons").api.apply()` or `.restore()`.

The icons are in `icons/spells/<spell-name>.png` and `icons/species/<species>.png` if you'd rather set them yourself.

## Licence

Made for Ryan Parker's campaign. Free to use in your own games.
