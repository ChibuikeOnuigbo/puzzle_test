/* Field records are collected at the indicated physical objects. */
const SURVEY_FILES = [
  {
    id: "delivery",
    title: "The Delivery",
    sources: [
      ["porch", "note", "Delivery instruction", "The office tape runs 1,470 cm between the end posts. Number 16 takes 480 cm. Its clerk read a wristwatch at 6:22 PM. The watch was three minutes fast."],
      ["porch", "mat", "Carbon under the mat", "Number 18 takes 510 cm. The missing frontage still has 40 cm of clearance at its left edge and 60 cm at its right. The carbon under the missing address is marked M and was pressed at 6:19. The two legible carbon marks are L at 6:18 and R at 6:20."],
      ["porch", "plate", "Lamp and gate measurements", "The posts run in consecutive house numbers. The lamp's direct light reaches 275 cm from the left post. Pots A, B and C stand 85 cm, 205 cm and 390 cm from that post."],
    ],
    cases: [
      ["The space between the posts", "Recover the address and the usable space inside its clearances.", [["House number"], ["Usable frontage in cm"]], ["17", "380"], "The gap measures 480 cm. Its two clearances use another 100 cm."],
      ["The lamp boundary", "Choose the pot outside the direct light and measure how far it stands past the boundary.", [["Pot", ["A", "B", "C"]], ["Distance in cm"]], ["C", "115"], "The lamp ends at 275 cm. Pot C is at 390 cm."],
      ["The carbon receipt", "Correct the clerk's time and name the carbon mark made in that minute.", [["Minute after 6 PM"], ["Carbon mark", ["L", "M", "R"]]], ["19", "M"], "The fast wristwatch showed 6:22 when the office clock read 6:19."],
    ],
  },
  {
    id: "inventory",
    title: "Four in the Frame",
    sources: [
      ["kitchen", "list", "Delivery tally", "This is yesterday's receipt. Eight bottles came in, three were opened and one was rejected. Two sealed bottles went straight back on the trolley. Fourteen rolls came in. Four went on the display board, five in the tasting tray and two back on the trolley."],
      ["kitchen", "bread", "Weights from the demonstration", "A retained bottle weighs 420 g full. A retained roll weighs 65 g. The tray alone weighs 90 g. A covered dish reads 540 g. The lid weighs 80 g and the empty dish 160 g."],
      ["diningroom", "dtable", "Serving assignment", "Only one of bread, apples and stew went to the quiet setting. Bread was in the basket. The cold apple dish clattered on porcelain when it was set down. The quiet setting used the only tin place, at the fifth position."],
    ],
    cases: [
      ["The return trolley", "Balance yesterday's receipt. How many sealed bottles and rolls stayed in reserve?", [["Bottles"], ["Rolls"]], ["2", "3"], "The tasting tray and display take stock out of reserve just as the outgoing trolley does."],
      ["Tare and load", "Find the loaded reserve tray's mass and the weight of food alone in the covered dish.", [["Tray and reserve in g"], ["Food alone in g"]], ["1125", "300"], "Two bottles and three rolls weigh 1,035 g. Add the 90 g tray. The dish has 300 g left once dish and lid are removed."],
      ["The quiet place", "File the dish from the quiet setting with its place number.", [["Dish", ["Apples", "Bread", "Stew"]], ["Place number"]], ["Stew", "5"], "Bread stayed in its basket and the apple dish was on porcelain. The stew went to the quiet tin place."],
    ],
  },
  {
    id: "reference",
    title: "The Reference Frames",
    sources: [
      ["hallway", "photo", "Plate made before the test", "Four marks soaked through the paper. A fifth red impression sits on the glass. The receiver at the shaft was two minutes fast when its call sheet marked 8:19."],
      ["kitchen", "kclock", "Kitchen receiver card", "The receiver marked 8:14 and ran three minutes slow at intake. Its backup print was made two actual minutes later. The transmitter sent only one intake call."],
      ["study", "type", "Ribbon and return call", "The Study relay printed 8:16. It ran one minute slow. A printer relay can copy a call without making a second original. Only the intake call authorized the inspection. The backup print belongs in the case sleeve."],
    ],
    cases: [
      ["Two receivers, one call", "Correct the Hallway and Kitchen intake minutes. File each actual minute after 8 PM.", [["Hallway"], ["Kitchen"]], ["17", "17"], "Subtract two minutes from the fast receiver and add three to the slow one."],
      ["The time on the return", "Correct the Study relay and calculate the Kitchen backup minute.", [["Study"], ["Kitchen backup"]], ["17", "19"], "The Study relay traces the same call. The Kitchen backup comes two actual minutes after intake."],
      ["The stamp that never sank", "File the number of genuine marks and the surface holding the extra impression.", [["Genuine marks"], ["Extra impression surface", ["Glass", "Ink pad", "Paper"]]], ["4", "Glass"], "A mark on removable glass belongs to the test rather than the page in the register."],
    ],
  },
  {
    id: "west",
    title: "The West Door",
    sources: [
      ["frontbedroom", "witnesses", "Front room orientation", "These field plates fixed north at the top of the original sheet. A metal vent lay east of a square yard drain. The attachment stamped WEST was hung with its north mark to the right."],
      ["westbedroom", "roomwindow", "Sightline from the West Bedroom", "The original drain is square. Through this window, the vent is below the drain on the turned plate. The printed turn is the only change to the drawing. The room faces the actual west boundary."],
      ["westbedroom", "register", "Linen allotment and correction note", "A 780 cm bolt went to the rear bed. The sheet took 340 cm, two pillow slips took 110 cm each, and cut seams took 60 cm. The main-register cutoff was 8:16. The faulty extra impression belongs to the minute after cutoff."],
    ],
    cases: [
      ["A quarter turn on the rail", "Turn the original north-up plan as it appears on the attachment. Where does its east-side vent appear?", [["Turn", ["Clockwise", "Counterclockwise", "Half turn"]], ["Vent relative to drain", ["Above", "Below", "Left", "Right"]]], ["Clockwise", "Below"], "Turning north to the right turns east down. The West Bedroom has the matching sightline."],
      ["The rear bed bolt", "Find the total in the two pillow slips and the length left after tailoring.", [["Pillow slips in cm"], ["Unused in cm"]], ["220", "160"], "The two slips take 220 cm. The sheet, slips and seams leave 160 of 780 cm."],
      ["A late impression", "File the corrected test minute and the count of original vacant-room reports established in the register.", [["Minute after 8 PM"], ["Original reports"]], ["17", "4"], "The test falls after the 8:16 cutoff. Four strips report a vacant property inside the window."],
    ],
  },
  {
    id: "archive",
    title: "The Room That Goes Missing",
    sources: [
      ["childroom", "cdrawings", "Section under the bed", "The rail is 54 cm from the floor at the far end and 4 cm lower near the seam. A brace hangs 12 cm below the lower rail. Keep 5 cm above the equipment if it passes underneath."],
      ["diningroom", "shelves", "File weights", "The scale reads 210 g for a dawn tracing with its frame and 265 g for the rain tracing with its frame. Each empty frame weighs 80 g. The loose sea tracing weighs 152 g."],
      ["servicepassage", "board", "Continuous service route", "The Staff door opens from the archive to the Service Passage. It is the only entry on this side of the file route. The stair arrives at the Linen Room. The next landing has the linen hatch. The main upstairs corridor is beyond that landing."],
    ],
    cases: [
      ["Below the brace", "Find the lowest physical clearance and the maximum equipment height with the safety margin.", [["Physical clearance in cm"], ["Equipment height in cm"]], ["38", "33"], "The near rail is 50 cm high. Subtract the 12 cm brace and then the 5 cm margin."],
      ["The unframed traces", "Take away the empty frames. Enter the lightest and heaviest loose tracing weights.", [["Lightest in g"], ["Heaviest in g"]], ["130", "185"], "Dawn is 130 g, rain is 185 g and sea is 152 g. The trays compare paper, never frames."],
      ["Return through the service stair", "Trace the intact route from the Staff door to the upstairs corridor. File the intermediate rooms in order.", [["First", ["Back Landing", "Linen Room", "Service Passage"]], ["Second", ["Back Landing", "Linen Room", "Service Passage"]], ["Third", ["Back Landing", "Linen Room", "Service Passage"]]], ["Service Passage", "Linen Room", "Back Landing"], "The passage reaches the stair. Above the linen hatch, the Back Landing joins the corridor."],
    ],
  },
  {
    id: "cut",
    title: "The Cut Frames",
    sources: [
      ["linenroom", "cloth", "Folded selector notice", "The uncropped master has a complete left edge and four holes. The inspector placed three exposures in the selector. Place lasted 24 frames. Name lasted 36 frames. The whole test reel lasted 90 frames."],
      ["projection", "cans", "Booth timer and relay card", "Process at 12 frames per second. Relay A writes its mark first. Relay B writes its mark two seconds after A. The gate lamp tests the state one second after B."],
      ["vault", "ledger", "The duplicate log", "The test copy is missing one perforation. Its stamp is still legible. The replacement family print has four holes and a cropped left edge. The contact strip is independent of both."],
    ],
    cases: [
      ["Uncut stock", "Identify the complete print and record the number of its perforations.", [["Strip", ["Contact strip", "Exposure trial", "Family print"]], ["Perforations"]], ["Contact strip", "4"], "The contact strip alone has both the complete edge and all four holes."],
      ["The held door frame", "Work out the remaining Door frames and their duration at the given projection speed. Use seconds to one decimal place.", [["Door frames"], ["Seconds"]], ["30", "2.5"], "After 24 Place and 36 Name frames, the 90-frame reel leaves 30 frames. Dividing by 12 gives 2.5 seconds."],
      ["Lamp after the relays", "If A writes at frame zero, record B's frame and the first frame at which the gate checks both.", [["B frame"], ["Gate frame"]], ["24", "36"], "At 12 frames per second, B writes at two seconds and the gate checks after three."],
    ],
  },
  {
    id: "splice",
    title: "The Splice Room",
    sources: [
      ["memory", "drawings", "The master routing diagram", "Four genuine impressions enter from the left. Each occupies nine frames. The lead-in uses 12 frames. The single bad impression begins on the next frame after all four genuine ones."],
      ["memory", "smallcam", "Frame reader's label", "The frame counter starts at zero. The master keeps running at 12 frames per second. The corrected recording is one minute after the 8:17 test. A continuous confirmation keeps all genuine impressions together."],
      ["memory", "figure", "Office evidence card", "The property office sends one filed origin and one checked address for each empty dwelling. The genuine location is the front gate of 17. The field card accepts porch, bedroom or copier as origin."],
    ],
    cases: [
      ["Where the cut belongs", "Find the first frame outside the genuine run and its timestamp in seconds after frame zero.", [["Frame index"], ["Seconds"]], ["48", "4"], "The 12 lead-in frames plus 36 genuine frames occupy indexes 0 through 47."],
      ["The corrected minute", "Find the clock minute and the number of intervening frames at normal projection speed.", [["Minute after 8 PM"], ["Frames in a minute"]], ["18", "720"], "The next minute is 8:18. Twelve frames per second through sixty seconds gives 720 frames."],
      ["The name on the envelope", "File the verified origin and address. Once the office has the record, decide what the master keeps.", [["Origin", ["Bedroom", "Copier", "Porch"]], ["Address number"]], ["Porch", "17"], "The checked address belongs at the front gate. The copying head can mark a print but it cannot move the gate."],
    ],
  },
];
