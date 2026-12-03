"""Invented people, places and sentences for the development diary. None of it is real."""

PEOPLE = ("Sam", "Priya", "Jonah", "Zoë", "Mom", "Dad", "Aunt Ruth", "Marcus", "Lena")
PLACES = (
    "the farmers market",
    "Harbor Park",
    "the library",
    "Café Lumière",
    "the climbing gym",
    "Grandma's old house",
    "the reservoir trail",
    "the hardware store",
)
FOODS = ("ramen", "tacos", "lentil soup", "crème brûlée", "pancakes", "dumplings", "pizza")

WEATHER = {
    "winter": (
        "Grey and cold all day; the radiator clanked like it was arguing with me.",
        "Snow overnight, maybe four inches, and the street was silent this morning.",
        "Bright, freezing sunshine. My breath hung in the air on the walk to the bus.",
        "Sleet. Stayed in as much as possible.",
    ),
    "spring": (
        "First properly warm day. Windows open for the first time this year.",
        "Rain on and off, the kind that makes everything smell green.",
        "The magnolia on the corner finally bloomed.",
        "Windy and bright, pollen everywhere.",
    ),
    "summer": (
        "Hot and sticky; the fan ran all night.",
        "A thunderstorm rolled through around four and cooled everything down.",
        "Long golden evening, light until almost nine.",
        "Humid morning, perfect evening.",
    ),
    "autumn": (
        "Crisp morning, leaves starting to turn on the maples.",
        "Drizzle all day, the cosy kind.",
        "Clear and cold, first frost on the car windshield.",
        "Warm for the season, one last sweater-free day.",
    ),
}

WEEKDAY = (
    "Work was a slog: back-to-back meetings until two, then finally some real focus time.",
    "Shipped the thing I've been fiddling with for weeks. Felt **really** good.",
    "Long call with {person} at lunch. We talked about everything and nothing.",
    "Quiet day at work. Read on the train home and missed my stop.",
    "Picked up groceries after work and made {food} for dinner.",
    "Dentist in the morning, which was exactly as fun as it sounds.",
    "Ran into {person} at {place}; we ended up talking for an hour.",
    "Too tired to cook, so {food} from the place on the corner.",
    "Worked from home. The cat sat on my keyboard twice during calls.",
    "Stayed late to finish a report, then a slow walk home to clear my head.",
)

WEEKEND = (
    "Slept in, then a long walk with {person} out to {place}.",
    "Spent the morning at {place} and the afternoon doing absolutely nothing.",
    "Cleaned the whole apartment top to bottom. Found three missing socks.",
    "{person} came over and we made {food} from scratch. It took forever and was worth it.",
    "Rode the bike along the river until my legs gave out.",
    "Lazy day. Coffee, a crossword, a nap, more coffee.",
    "Went to {place} with {person}, then {food} on the way home.",
    "Fixed the wobbly shelf at last. Only one trip to the hardware store.",
)

REFLECTIONS = (
    "Grateful for small things today.",
    "I want to remember how *calm* this evening felt.",
    "Need to call {person} back tomorrow.",
    "Going to bed early for once.",
    "Not a remarkable day, but a good one.",
    "Feeling a bit restless. Maybe it's time to plan a trip.",
    "Note to self: drink more water, doom-scroll less.",
)

LONG = (
    (
        "Had one of those conversations with {person} that keeps rattling around afterwards. "
        "We talked about how strange it is that the years feel shorter now, and whether that's "
        "because less is new, or because we've stopped paying attention."
    ),
    (
        "Started reading a new novel and could not put it down. Stayed up far too late, which "
        "I'll regret at seven tomorrow, but the last chapter was *so* good."
    ),
    (
        "Spent a while looking through old photos with {person}. Half of them I'd forgotten "
        "entirely, the other half I remembered completely differently."
    ),
)

HEADINGS = (
    "A good one",
    "Rainy day thoughts",
    "Small wins",
    "Errands",
    "Slow Sunday",
    "Busy busy",
    "Back to normal",
    "Out and about",
    "Cosy evening",
    "Long week",
)

LISTS = (
    ("Highlights:", ("Breakfast with {person}", "Finished my book", "Nobody needed me after six")),
    ("Groceries I forgot:", ("Milk", "Lemons", "The good bread")),
    ("Things to do this weekend:", ("Call {person}", "Return library books", "Fix the bike")),
    (
        "Overheard today:",
        ("\"It's not a phase, it's a lifestyle\"", '"Who brings soup to a picnic?"'),
    ),
)
NUMBERED = (
    ("Plan for tomorrow:", ("Early run", "Finish the report", "{food} with {person}")),
    ("Best moments of the week:", ("The thunderstorm", "Laughing with {person}", "Clean sheets")),
)
LINKS = (
    "Found [a great recipe](https://example.com/recipes/{food_slug}) for {food}.",
    "{person} sent me [this article](https://example.com/articles/slow-mornings) about mornings.",
)

HOLIDAYS = {
    (1, 1): ("New Year's Day", "Slow start to the year. Wrote a list of hopes, not resolutions."),
    (2, 14): ("Valentine's", "Made {food} and lit too many candles."),
    (3, 12): ("Sam's birthday", "Surprise dinner for Sam at {place}. He actually was surprised."),
    (7, 4): ("Fourth of July", "Fireworks over the harbor; the dog hid under the bed."),
    (8, 3): ("Mom's birthday", "Called Mom first thing and sang badly. She loved it."),
    (10, 31): ("Halloween", "Handed out candy to forty-odd tiny superheroes."),
    (12, 24): ("Christmas Eve", "Wrapped presents late, watched the old movie again."),
    (12, 25): ("Christmas", "Too much food, the good kind of tired."),
}
THANKSGIVING = ("Thanksgiving", "Twelve people around the table. {person} brought {food}.")
LEAP_DAY = ("Leap day", "A bonus day! Did something new: took a pottery class at {place}.")
