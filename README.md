# Campaign Icons

Hand-drawn icons for D&D 5e spells: 762 of them, one design per spell. Each is a white shape on a framed background in the colour of its school of magic: Abjuration blue, Conjuration amber, Divination teal, Enchantment pink, Evocation red, Illusion purple, Necromancy charcoal, Transmutation green.

Pixel-art characters for 155 species (D&D sourcebooks and World of Warcraft races): one full-body adventurer in action per species or variant, each with their own pose, gear and frame.

## Use

As GM: **Game Settings > Configure Settings > Campaign Icons > Apply icons**. Every spell and species that matches gets its icon. This covers world items, items on actors, and Item compendiums. Each item's previous icon is saved, and **Restore icons** puts it back.

Items are matched by name, so spells and species from the SRD, D&D Beyond imports or your own entries all work. Species names are recognised in the usual forms: "High Elf", "Elf (High Elf)", "Elf, High". Run **Apply icons** again after adding new spells or species.

You can also run it from a macro: `game.modules.get("campaign-icons").api.apply()` or `.restore()`.

The icons are in `icons/spells/<spell-name>.png` and `icons/species/<species>.png` if you'd rather set them yourself.

## Licence

Made for Ryan Parker's campaign. Free to use in your own games.
