#!/usr/bin/env python3
"""Build the Pixel Hills research proposal on the INES cover from the SLL file."""

from __future__ import annotations

import shutil
import zipfile
from pathlib import Path

SOURCE = Path("/home/ubuntu/.cursor/projects/workspace/uploads/SLL_Propsal_Word_60b6.docx")
OUTPUT = Path("/workspace/docs/Pixel-Hills-Research-Proposal.docx")

TITLE = (
    "Pixel Hills: A Bilingual Virtual Laboratory for Chemistry, Biology, "
    "Physics, and the Geography of Rwanda"
)


def esc(text: str) -> str:
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def run(text: str, *, size: int = 24, bold: bool = False) -> str:
    bold_xml = "<w:b/><w:bCs/>" if bold else ""
    fonts = (
        '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" '
        'w:cs="Times New Roman"/>'
    )
    props = f"<w:rPr>{fonts}{bold_xml}<w:sz w:val=\"{size}\"/><w:szCs w:val=\"{size}\"/></w:rPr>"
    return f"<w:r>{props}<w:t xml:space=\"preserve\">{esc(text)}</w:t></w:r>"


def paragraph(
    text: str,
    *,
    kind: str = "body",
    size: int = 24,
    bold: bool = False,
) -> str:
    if kind == "chapter":
        ppr = (
            '<w:pPr><w:pStyle w:val="Heading3"/>'
            '<w:spacing w:before="0" w:after="240" w:line="360" w:lineRule="auto"/>'
            '<w:jc w:val="center"/>'
            f'<w:rPr><w:b/><w:sz w:val="{size}"/><w:szCs w:val="{size}"/></w:rPr></w:pPr>'
        )
        bold = True
    elif kind == "heading":
        ppr = (
            "<w:pPr>"
            '<w:spacing w:before="280" w:after="120" w:line="360" w:lineRule="auto"/>'
            '<w:jc w:val="left"/>'
            f'<w:rPr><w:b/><w:sz w:val="{size}"/><w:szCs w:val="{size}"/></w:rPr></w:pPr>'
        )
        bold = True
    elif kind == "caption":
        ppr = (
            "<w:pPr>"
            '<w:spacing w:before="200" w:after="80" w:line="276" w:lineRule="auto"/>'
            '<w:jc w:val="center"/>'
            f'<w:rPr><w:b/><w:sz w:val="{size}"/><w:szCs w:val="{size}"/></w:rPr></w:pPr>'
        )
        bold = True
    elif kind == "ref":
        ppr = (
            "<w:pPr>"
            '<w:spacing w:before="0" w:after="120" w:line="276" w:lineRule="auto"/>'
            '<w:ind w:left="720" w:hanging="720"/>'
            '<w:jc w:val="left"/>'
            f'<w:rPr><w:sz w:val="{size}"/><w:szCs w:val="{size}"/></w:rPr></w:pPr>'
        )
    elif kind == "item":
        ppr = (
            "<w:pPr>"
            '<w:spacing w:before="40" w:after="80" w:line="360" w:lineRule="auto"/>'
            '<w:ind w:left="709" w:hanging="360"/>'
            '<w:jc w:val="both"/>'
            f'<w:rPr><w:sz w:val="{size}"/><w:szCs w:val="{size}"/></w:rPr></w:pPr>'
        )
    else:
        ppr = (
            "<w:pPr>"
            '<w:spacing w:before="0" w:after="160" w:line="360" w:lineRule="auto"/>'
            '<w:ind w:firstLine="709"/>'
            '<w:jc w:val="both"/>'
            f'<w:rPr><w:sz w:val="{size}"/><w:szCs w:val="{size}"/></w:rPr></w:pPr>'
        )
    fonts_note = ""
    return f"<w:p>{ppr}{run(text, size=size, bold=bold)}{fonts_note}</w:p>"


def cell(text: str, width: int, *, header: bool = False) -> str:
    align = "center" if header else "left"
    weight = run(text, size=22, bold=header)
    borders = (
        '<w:tcBorders>'
        '<w:top w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
        '<w:left w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
        '<w:bottom w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
        '<w:right w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
        "</w:tcBorders>"
    )
    return (
        f'<w:tc><w:tcPr><w:tcW w:w="{width}" w:type="dxa"/>{borders}</w:tcPr>'
        f'<w:p><w:pPr><w:spacing w:before="40" w:after="40" w:line="240" w:lineRule="auto"/>'
        f'<w:jc w:val="{align}"/>'
        f'<w:rPr><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:pPr>'
        f"{weight}</w:p></w:tc>"
    )


def table(rows: list[tuple[str, str, str]], widths: tuple[int, int, int]) -> str:
    total = sum(widths)
    grid = "".join(f'<w:gridCol w:w="{width}"/>' for width in widths)
    body = []
    for index, row in enumerate(rows):
        cells = "".join(
            cell(value, widths[column], header=(index == 0))
            for column, value in enumerate(row)
        )
        body.append(f"<w:tr>{cells}</w:tr>")
    return (
        "<w:tbl><w:tblPr>"
        f'<w:tblW w:w="{total}" w:type="dxa"/>'
        '<w:jc w:val="center"/>'
        '<w:tblLayout w:type="fixed"/>'
        "<w:tblCellMar>"
        '<w:top w:w="40" w:type="dxa"/>'
        '<w:left w:w="80" w:type="dxa"/>'
        '<w:bottom w:w="40" w:type="dxa"/>'
        '<w:right w:w="80" w:type="dxa"/>'
        "</w:tblCellMar></w:tblPr>"
        f"<w:tblGrid>{grid}</w:tblGrid>"
        f"{''.join(body)}</w:tbl>"
    )


def header_xml() -> str:
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:tbl>
    <w:tblPr>
      <w:tblW w:w="9638" w:type="dxa"/>
      <w:tblBorders>
        <w:top w:val="nil"/>
        <w:left w:val="nil"/>
        <w:bottom w:val="single" w:sz="6" w:space="0" w:color="1B4F72"/>
        <w:right w:val="nil"/>
        <w:insideH w:val="nil"/>
        <w:insideV w:val="nil"/>
      </w:tblBorders>
    </w:tblPr>
    <w:tblGrid>
      <w:gridCol w:w="3200"/>
      <w:gridCol w:w="6438"/>
    </w:tblGrid>
    <w:tr>
      <w:tc>
        <w:tcPr><w:tcW w:w="3200" w:type="dxa"/></w:tcPr>
        <w:p>
          <w:pPr><w:jc w:val="left"/></w:pPr>
          <w:r>
            <w:rPr>
              <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
              <w:b/>
              <w:sz w:val="20"/>
              <w:szCs w:val="20"/>
            </w:rPr>
            <w:t>INES-Ruhengeri</w:t>
          </w:r>
        </w:p>
      </w:tc>
      <w:tc>
        <w:tcPr><w:tcW w:w="6438" w:type="dxa"/></w:tcPr>
        <w:p>
          <w:pPr><w:jc w:val="right"/></w:pPr>
          <w:r>
            <w:rPr>
              <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
              <w:sz w:val="20"/>
              <w:szCs w:val="20"/>
            </w:rPr>
            <w:t>Pixel Hills research proposal</w:t>
          </w:r>
        </w:p>
      </w:tc>
    </w:tr>
  </w:tbl>
</w:hdr>
"""


def footer_xml() -> str:
    return """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p>
    <w:pPr>
      <w:pBdr>
        <w:top w:val="single" w:sz="6" w:space="1" w:color="1B4F72"/>
      </w:pBdr>
      <w:jc w:val="center"/>
    </w:pPr>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:sz w:val="20"/>
        <w:szCs w:val="20"/>
      </w:rPr>
      <w:fldChar w:fldCharType="begin"/>
    </w:r>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:sz w:val="20"/>
        <w:szCs w:val="20"/>
      </w:rPr>
      <w:instrText xml:space="preserve"> PAGE </w:instrText>
    </w:r>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:sz w:val="20"/>
        <w:szCs w:val="20"/>
      </w:rPr>
      <w:fldChar w:fldCharType="separate"/>
    </w:r>
    <w:r>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
        <w:sz w:val="20"/>
        <w:szCs w:val="20"/>
      </w:rPr>
      <w:t>1</w:t>
    </w:r>
    <w:r>
      <w:fldChar w:fldCharType="end"/>
    </w:r>
  </w:p>
</w:ftr>
"""


def body_xml() -> str:
    parts: list[str] = [
        paragraph("CHAPTER 1: GENERAL INTRODUCTION", kind="chapter", size=32),
        paragraph("1.1 Background of the study", kind="heading", size=28),
        paragraph(
            "Rwanda’s competence-based curriculum asks learners to use knowledge, not only to memorise it. "
            "The framework for pre-primary to upper secondary education treats science and technology as part "
            "of that aim (Rwanda Education Board, 2015b). Chapter 2 sets out the chemistry units, and the physics "
            "and biology competences, for the three topics under test. A physical laboratory is still "
            "the right place to learn how to handle apparatus. Many classrooms, though, do not have a stocked "
            "bench every time the syllabus reaches an experiment. The lesson then falls back on a textbook."
        ),
        paragraph(
            "Reviews of science education find that a virtual laboratory can support the conceptual part of "
            "that work. A virtual investigation can slow a process down, hide a distracting detail, and connect "
            "an equation to something the student can see. It can also let a class run more trials in the same "
            "period. It does not replace the practical skill of setting up real equipment, and the strongest "
            "use is beside a physical laboratory rather than instead of one (de Jong et al., 2013). A review of "
            "quasi-experimental studies likewise found that computer simulations can improve laboratory "
            "learning, while warning that the result depends on the lesson around the simulation "
            "(Rutten et al., 2012)."
        ),
        paragraph(
            "Pixel Hills is a browser laboratory for that setting. It is built for secondary students in Rwanda "
            "and can be used in English or Kinyarwanda. Chemistry has nine laboratories: the periodic table, "
            "element comparison, molecules, balancing equations, predicting reactions, the pH scale, titration, "
            "a reaction bench, and the school tools on that bench. Biology has eight: body systems, cells, a "
            "microscope, DNA base pairing, one-gene Punnett squares, the heart, digestion, and staying well. "
            "Physics has ten laboratories. One of them puts Earth, the Moon, and Mars side by side, "
            "at 9.81, 1.62, and 3.71 m/s², and that comparison counts as one laboratory. The other nine are "
            "projectile motion, simple machines, energy, a simple circuit, a household electricity bill, "
            "magnetism, waves, sound, and optics. Geography has "
            "eight laboratories on Rwanda: the map, a relief model, population, climate, farming, resources, "
            "volcanoes and earthquakes, and past landscapes. The counts are the laboratories a student can open "
            "in the application, not a promise that every syllabus unit is covered."
        ),
        paragraph(
            "The geography laboratories use published figures. The Fifth Rwanda Population and Housing Census "
            "counted 13,246,394 people in August 2022, up from 10,515,973 in 2012, an average annual growth of "
            "2.3 percent (National Institute of Statistics of Rwanda, 2023). The Seasonal Agricultural Survey "
            "for Season A 2026, covering September 2025 to February 2026, estimates national production at "
            "1,331,143 tonnes of banana, 675,768 tonnes "
            "of sweet potato, 491,564 tonnes of Irish potato, and 488,622 tonnes of maize (National Institute "
            "of Statistics of Rwanda, 2026). Those four national totals are in the survey narrative. Table 15 "
            "of the same report is district production, in metric tonnes. In that table, Irish potato "
            "production is highest in Nyabihu, Rubavu, Musanze, and Burera, and maize production is highest "
            "in the Eastern Province, particularly Nyagatare, Kirehe, Gatsibo, and Kayonza. "
            "The household electricity bill uses the residential blocks in force from 1 October 2025: 89, 310, "
            "and 369 Rwandan francs per kilowatt-hour for the first 20 kWh, the next block through 50 kWh, and "
            "the remainder, before value-added tax and the regulatory fee (Rwanda Utilities Regulatory Authority, 2025). "
            "Installed electricity capacity at the end of June 2024 was 406.402 MW, which the laboratory rounds "
            "to 406 MW (Rwanda Energy Group, 2024). For 2024 the mineral notes use 6,485 tonnes of cassiterite, "
            "about 4,100 tonnes of contained tin, 2,741 tonnes of wolframite, and an estimated 1,300 tonnes of "
            "columbite-tantalite concentrate (Fong-Sam, 2026)."
        ),
        paragraph(
            "The map uses province, district, and sector outlines from geoBoundaries under a Creative Commons "
            "Attribution 4.0 licence (Runfola et al., 2020). Element properties come from the PubChem periodic "
            "table (National Center for Biotechnology Information, n.d.). Climate uses World Meteorological "
            "Organization normals published by the National Oceanic and Atmospheric Administration for Kigali "
            "Airport, Gisenyi, Ruhengeri, Nyagatare, Kamembe, and Butare. Five of those stations use the "
            "1991–2020 normals. Butare’s temperature is the 1961–1990 normal, Kamembe has rainfall but no "
            "published temperature normal in this set, and station heights are read from the elevation grid, "
            "so they are approximate (National Oceanic and Atmospheric Administration, n.d.)."
        ),
        paragraph("1.2 Problem statement", kind="heading", size=28),
        paragraph(
            "Students who meet chemical reactions, projectile motion, and human body systems only in a textbook "
            "have little chance to change a variable and see the result. A simulation can offer that chance "
            "when the school bench cannot. The open question is whether the simulation actually improves "
            "understanding, compared with careful reading of the same topics. A demonstration that looks busy "
            "is not evidence of learning."
        ),
        paragraph(
            "A second gap is the help a student can ask for while studying. An unrestricted chat will name the "
            "correct option on a test if the student asks. Once that happens, the pre-test and the post-test no "
            "longer measure what the student learned. Pixel Hills keeps the laboratory and the test apart: "
            "the same items are given before and after study, the score is not shown, and the tutor refuses "
            "a test answer."
        ),
        paragraph(
            "A third gap is local content. A general science animation does not show Rwanda’s districts, "
            "seasons, farms, or power plants, and it rarely offers Kinyarwanda. Pixel Hills puts those "
            "geography laboratories beside the science laboratories and offers an English and Kinyarwanda "
            "interface. The Kinyarwanda wording in the present build is a machine draft. The interface says "
            "so, and a native speaker still has to review it. The pre-test, the post-test, the consent text, "
            "and the survey stay in English so both study groups read the same instruments."
        ),
        paragraph("1.3 Objectives of the study", kind="heading", size=28),
        paragraph("1.3.1 General objective", kind="heading", size=24),
        paragraph(
            "To design, implement, and evaluate a bilingual virtual laboratory that helps secondary students "
            "in Rwanda learn chemistry, biology, physics, and the geography of Rwanda, and to compare "
            "interactive study with textbook-only study on the same tests."
        ),
        paragraph("1.3.2 Specific objectives", kind="heading", size=24),
        paragraph(
            "a. To build a web application with student and teacher accounts and an English/Kinyarwanda interface.",
            kind="item",
        ),
        paragraph(
            "b. To implement the 35 laboratories specified in section 1.1, nine in chemistry, eight in biology, ten in physics, and eight in geography.",
            kind="item",
        ),
        paragraph(
            "c. To keep the tutor on the subject that is open, and to stop it from giving a pre-test, post-test, or multiple-choice answer.",
            kind="item",
        ),
        paragraph(
            "d. To record consent and to store study records under an anonymous participant identifier, separate from the name and email used to log in.",
            kind="item",
        ),
        paragraph(
            "e. To give both groups the same pre-test and the same post-test, and to keep the post-test locked until the pre-test has been submitted.",
            kind="item",
        ),
        paragraph(
            "f. To assign students to a laboratory group or a textbook group, and to keep the textbook group out of the gated experiments.",
            kind="item",
        ),
        paragraph(
            "g. To evaluate learning gain, active time, and usability, and to report the limits of a small quasi-experiment.",
            kind="item",
        ),
        paragraph("1.4 Research questions", kind="heading", size=28),
        paragraph(
            "1. Do students who use the interactive laboratory gain more, from pre-test to post-test, than students who study the same topics from the textbook materials?",
            kind="item",
        ),
        paragraph(
            "2. Does active time on the study activity differ between the laboratory group and the textbook group?",
            kind="item",
        ),
        paragraph(
            "3. How usable do laboratory-group students find the platform, on the System Usability Scale?",
            kind="item",
        ),
        paragraph(
            "4. What remains out of reach when a browser laboratory stands in for a physical school bench?",
            kind="item",
        ),
        paragraph(
            "5. What has to change before the Kinyarwanda interface and a wider school trial can be trusted?",
            kind="item",
        ),
        paragraph("1.5 Research hypotheses", kind="heading", size=28),
        paragraph(
            "H1: The laboratory group will have a higher mean learning gain than the textbook group."
        ),
        paragraph(
            "H2: The laboratory group will record more active time during the study activity than the textbook group."
        ),
        paragraph(
            "H3: Laboratory-group students will complete the System Usability Scale. The study will report the 0–100 score and will keep the three extra opinion items outside that score. There is no single pass mark in this proposal."
        ),
        paragraph(
            "The school trial is where these statements get tested. Learning gain, active time, and the usability score are defined in section 3.15, and section 3.11 says which test is used. The scores may support the statements, weaken them, or be too few to tell. Software that runs is not, by itself, evidence for H1."
        ),
        paragraph("1.6 Choice of the study", kind="heading", size=28),
        paragraph(
            "A final-year software engineering project at INES-Ruhengeri has to show an interface, a database, "
            "and a design that can be checked. Pixel Hills needs those, and classroom accounts as well. A "
            "laptop, a browser, and open-source tools are enough to build it. The software does not need a "
            "stocked bench of its own."
        ),
        paragraph(
            "The curriculum already asks learners to investigate (Rwanda Education Board, 2015b). Studies of "
            "simulations find that they can carry the ideas in a lesson when the lesson around them is sound, "
            "and that the improvement is not guaranteed (de Jong et al., 2013; Rutten et al., 2012). This "
            "study puts that question to one secondary class, on chemical reactions, projectile motion, and "
            "human body systems, with tests that do not show the answers."
        ),
        paragraph("1.7 Significance of the study", kind="heading", size=28),
        paragraph(
            "For a student, the platform is a way to change a coefficient, a launch angle, or a body system "
            "and see what follows, even in a week when the school bench is empty. A teacher gets one set of "
            "notes for a laboratory class and another for a textbook class, and a tutor that will not finish "
            "the test. Someone taking the project up later at INES-Ruhengeri can add a laboratory without "
            "rebuilding the accounts, the tests, or the export."
        ),
        paragraph(
            "The geography pages also carry a checked set of national figures: the 2022 census, Season A 2026 "
            "crop production, the October 2025 household tariff, the June 2024 installed capacity, and the "
            "2024 mineral totals cited above. Those pages are for teaching. The quasi-experiment is scored "
            "on the tests."
        ),
        paragraph("1.8 Delimitation of the study", kind="heading", size=28),
        paragraph(
            "The tested topics are chemical reactions, projectile motion, and human body systems. Each test has "
            "ten items, thirty in all. Geography is there to be learned from, and it is not part of the "
            "comparison. The trial is one secondary class that agrees to take part, within reach of "
            "INES-Ruhengeri in Musanze. The write-up will describe that class, and only that class."
        ),
        paragraph(
            "A logged-in textbook student cannot open biology, physics, or the chemistry experiments "
            "(balancing, prediction, pH, titration, and the reaction bench). The periodic table, element "
            "comparison, molecules, the lab-tool notes, and the geography pages stay open. Someone who is not "
            "logged in can still open the simulations, because the pages run in the browser. Section 3.10 "
            "comes back to the tutor, which only the laboratory arm sees, and to that logged-out use, because "
            "either one can muddy the comparison."
        ),
        paragraph(
            "Lighting a Bunsen burner, or reading a real burette, is outside what this laboratory can teach. "
            "The Kinyarwanda interface is still a machine draft, waiting for a native speaker. The tutor "
            "explains the open subject. It does not mark the test, and it is not a doctor. The staying-well "
            "page says it is not a diagnosis."
        ),
        paragraph("1.9 Organization of the study", kind="heading", size=28),
        paragraph(
            "Three chapters follow. This one sets out the background, the problem, the objectives, the "
            "questions, the hypotheses, and the limits. Chapter 2 is the reading behind the design, including "
            "the syllabus pages for the tested topics. Chapter 3 is the plan for running the study: who sits "
            "in which group, how the test is checked, how the scores are analysed, and how consent is handled. "
            "The timetable, the budget, and the references come after Chapter 3."
        ),
        paragraph(
            "The dissertation will keep that shape, with a fuller Chapter 2, a Chapter 4 on what the scores "
            "showed, and a Chapter 5 for the conclusion and the recommendations. The consent text, the "
            "guardian and assent forms, and the test items go in the appendices."
        ),
        paragraph("CHAPTER 2: LITERATURE REVIEW", kind="chapter", size=32),
        paragraph("2.1 Virtual laboratories and physical laboratories", kind="heading", size=28),
        paragraph(
            "A student still learns to handle real apparatus on a physical bench. What a virtual laboratory "
            "can add is the conceptual part: slowing a change down, setting aside a detail that gets in the "
            "way, tying an equation to something visible, and giving a class time for more than one trial. "
            "de Jong, Linn, and Zacharia place the strongest use beside a physical laboratory, not in its "
            "place (de Jong et al., 2013). Reviewing quasi-experiments, Rutten, van Joolingen, and van der "
            "Veen found that simulations can improve laboratory learning, and that the size of the improvement "
            "hangs on the lesson around the screen (Rutten et al., 2012). Pixel Hills asks whether that "
            "finding holds in one Rwandan class. A busy screen is not the evidence."
        ),
        paragraph("2.2 Curriculum documents for the tested topics", kind="heading", size=28),
        paragraph(
            "The summary of the competence-based curriculum is the wide frame, from pre-primary to upper "
            "secondary. Science and technology is one of the basic competences, and the aim is to do more "
            "than memorise (Rwanda Education Board, 2015b). The senior subject maps are not printed in that "
            "summary. The thirty items in the build today are still placeholders. They will be rewritten "
            "against the documents that name the topics, and that rewriting comes before the trial. The "
            "wording in the files now should not be read as a finished match to a syllabus unit."
        ),
        paragraph(
            "The chemistry items will be checked against the advanced level chemistry syllabus "
            "(Rwanda Education Board, 2015a). Senior 4 Unit 16 is acids and bases, through the Arrhenius, "
            "Bronsted–Lowry, and Lewis theories. Unit 17 is reduction and oxidation, including balancing "
            "redox equations. Unit 18 is energy changes, with profile diagrams for exothermic and endothermic "
            "reactions. Senior 5 Unit 11 is preparing a standard solution and finding a concentration by "
            "titration. Senior 6 Unit 9 is measuring and calculating the pH of acidic and alkaline solutions. "
            "Unit 10 is indicators and titration curves. Units 13 and 14 are the factors that change the rate "
            "of a reaction, and how that rate is measured. The placeholders talk about reactants, products, "
            "atoms, and an exothermic change. Matching them to these units means rewriting them. The sentences "
            "in the files now are not Unit 17."
        ),
        paragraph(
            "Projectile motion and human body systems appear in the subject overviews of the full curriculum "
            "framework (Ministry of Education, 2015). Under motion in fields, the Senior 4 physics competence "
            "is to make a quantitative analysis of circular and projectile motion. Gravitational field "
            "potential is listed separately. In Pixel Hills, Earth, the Moon, and Mars share one laboratory, "
            "at 9.81, 1.62, and 3.71 m/s². That is one screen, not three, and it does not cover the whole "
            "gravitational-field competence. In the biology overview for Senior 4 to Senior 6, transport in "
            "animals asks learners to relate the structures of the circulatory system and the lymphatic "
            "system to their functions. Gaseous exchange is its own competence. The body-systems items will "
            "be checked against those two. The ordinary-level maps in the same framework belong to another "
            "course, and they are not the target here."
        ),
        paragraph("2.3 Published series used in the laboratories", kind="heading", size=28),
        paragraph(
            "The geography and electricity laboratories use the series already cited in section 1.1. "
            "Population comes from the census main indicators (National Institute of Statistics of Rwanda, 2023). "
            "For Season A 2026, the national production totals sit in the survey narrative, and Table 15 is "
            "production by district, in metric tonnes (National Institute of Statistics of Rwanda, 2026). The "
            "household tariff, installed capacity, mineral totals, boundaries, the element table, and the "
            "climate normals are the other series in that section. The pages teach. They are not the score "
            "the comparison uses."
        ),
        paragraph("2.4 Usability and the planned comparison", kind="heading", size=28),
        paragraph(
            "The laboratory group answers the ten System Usability Scale items in Brooke’s own wording. Change "
            "a sentence and it is no longer that scale (Brooke, 1996). The 0–100 result describes that arm. "
            "It is not the learning test, and the textbook group does not take it. The comparison that will "
            "be run is the one written in section 3.11, before any class scores exist. Cohen’s d, Welch’s "
            "t-test, the Mann–Whitney U test, and the Shapiro–Wilk test are named there so the analysis is "
            "not picked afterwards because it happens to look significant "
            "(Cohen, 1988; Mann & Whitney, 1947; Shapiro & Wilk, 1965; Welch, 1947)."
        ),
        paragraph("CHAPTER 3: RESEARCH METHODOLOGY", kind="chapter", size=32),
        paragraph("3.1 Research design", kind="heading", size=28),
        paragraph(
            "The software is built first. The learning claim is then tried as a quasi-experiment: one "
            "pre-test, two different ways of studying, then the same post-test. The students are the class "
            "that agrees, not a draw from schools across Rwanda. Inside one class, assignment follows the "
            "rule in section 3.5. If the school has two streams, each stream is placed as a whole. Classmates "
            "still share a school, a teacher, and a timetable, so the design stays quasi-experimental even "
            "when people are balanced one by one."
        ),
        paragraph("3.2 Conceptual framework", kind="heading", size=28),
        paragraph(
            "Three columns are enough to see the study. On the left are the competence-based topics and the "
            "public datasets. In the middle, Pixel Hills turns those into laboratories, a tutor that stays on "
            "the open subject, and one path of tests for both groups. On the right are learning gain, active "
            "time, and, for the laboratory group, a usability score. Table 1 says the same thing in a line. "
            "If the tutor gives away an answer, or a textbook student runs a simulation while logged out, the "
            "gain cannot be read as the effect of the simulations alone."
        ),
        paragraph("Table 1. Conceptual framework of the study", kind="caption", size=24),
        table(
            [
                ("Inputs", "Pixel Hills", "Outputs"),
                (
                    "Competence-based science topics; census, agriculture, tariff, energy, mineral, climate, boundary, and element data",
                    "Bilingual laboratories; textbook gate; tutor that refuses a test answer; same pre-test and post-test",
                    "Learning gain; active time; System Usability Scale score for the laboratory group",
                ),
            ],
            (2800, 4000, 2838),
        ),
        paragraph("3.3 Study area", kind="heading", size=28),
        paragraph(
            "The software is being written at INES-Ruhengeri, in Musanze. The trial needs one secondary class "
            "that can be visited from there, and whose school and class teacher agree in writing to host the "
            "session. No school is named here, because none has been asked. Onboarding and any collection of "
            "scores wait for that permission. Section 3.12 is the consent that has to come with it."
        ),
        paragraph("3.4 Population and sample", kind="heading", size=28),
        paragraph(
            "The students in view are in senior secondary and are studying the tested topics. The sample is "
            "the class that agrees to take part, however many that is. One class is enough to try the consent "
            "steps, the tests, the two activities, and the survey. It is too small for a figure about the "
            "country. The write-up will say how many had guardian consent and student assent, how many handed "
            "in a pre-test only, how many have both scores, and how many finished the survey. People who were "
            "not there will not be added in."
        ),
        paragraph("3.5 Assignment and monitoring of spillover", kind="heading", size=28),
        paragraph(
            "The plan is one class, and one way of assigning it. After guardian consent and student assent, "
            "the next participant joins the smaller arm. If the arms are equal, the choice is a coin flip. "
            "Moving someone later is written down as a manual change. The two arms sit apart. The session is "
            "supervised, and each student stays logged in on the account for their own arm."
        ),
        paragraph(
            "Whether the arms leak into each other shows up in two places. The activity log shows what a "
            "logged-in account opened, and the person in the room notes a shared screen or a shared answer. "
            "Classmates can still talk once they leave. That talk is outside the log, and the write-up will "
            "say so."
        ),
        paragraph(
            "If the school offers two streams instead, the coin flip is set aside. One stream is the "
            "laboratory arm and the other is the textbook arm, recorded as a manual assignment. The two rules "
            "are not used together in one sample."
        ),
        paragraph("3.6 Sources of data", kind="heading", size=28),
        paragraph(
            "What the class itself produces is the pre-test, the post-test, the activity log, and the survey. "
            "The laboratories also hold published series, the ones named in section 1.1: the 2022 census main "
            "indicators (National Institute of Statistics of Rwanda, 2023), the Season A 2026 agricultural "
            "survey (National Institute of Statistics of Rwanda, 2026), the October 2025 end-user tariff "
            "(Rwanda Utilities Regulatory Authority, 2025), the Rwanda Energy Group annual report for the year "
            "ending June 2024 (Rwanda Energy Group, 2024), the Rwanda chapter of the 2024 Minerals Yearbook "
            "(Fong-Sam, 2026), geoBoundaries (Runfola et al., 2020), the PubChem periodic table "
            "(National Center for Biotechnology Information, n.d.), and the WMO climate normals "
            "(National Oceanic and Atmospheric Administration, n.d.)."
        ),
        paragraph(
            "The four national crop totals in section 1.1 are the survey’s figures for the country as a whole. "
            "Table 15 is the district table, in metric tonnes. Where a density is shown, the district area "
            "comes from the geoBoundaries outline and includes lake water, so the density is only rough."
        ),
        paragraph("3.7 Techniques of data collection", kind="heading", size=28),
        paragraph(
            "An identifier such as P-0001 is created only after the permissions in section 3.12. That includes "
            "written consent from a parent or guardian, and assent from the student. The consent screen in "
            "the application is still a draft. It stores a click by the student alone. That click is not the "
            "record for a minor, and it will not open an identifier before the guardian’s form is on file. "
            "If a later version of the text is accepted, a consent row is added and the group stays as it was."
        ),
        paragraph(
            "The pre-test is taken once. Starting it stores the order of the questions and the order of the "
            "options. The browser receives the prompts and the shuffled choices. It does not receive the "
            "correct index or the explanation. The post-test uses the same question identifiers in a new "
            "order. It stays locked until the pre-test has been submitted, and it can be submitted once. The "
            "student sees that the test went in, not the score and not the answers."
        ),
        paragraph(
            "Between the tests, the laboratory group works in the interactive modules and the textbook group "
            "works from the written materials. Both can send activity events while logged in. Active time "
            "counts only while the tab is visible and the page has been used in the last 60 seconds. The quiz "
            "clock is a different measure: the time from start to submit, including time away from the page. "
            "After the post-test, the survey opens. One response is kept. Sending it marks that participant "
            "as finished."
        ),
        paragraph("3.8 Instruments and validation", kind="heading", size=28),
        paragraph(
            "Thirty multiple-choice items make up the test, ten on chemical reactions, ten on projectile "
            "motion, and ten on human body systems. The same items come back after the activity, in a new "
            "order. The files are still marked as placeholders. Before any trial scores are collected, the "
            "items will be lined up with the units and competences in section 2.2, read by the supervisor and "
            "the host teacher, and tried in a small pilot. The pilot asks whether an item can be read, "
            "whether the keyed answer is the one the syllabus supports, and whether there are still ten items "
            "on each topic. Items that fail are rewritten. Pilot scores stay out of the trial. Practice tests "
            "are separate, may be taken again, and are left out of the export."
        ),
        paragraph(
            "The laboratory survey opens with the ten System Usability Scale items, in Brooke’s wording "
            "(Brooke, 1996). The server turns those ten into a score from 0 to 100. Three further Likert "
            "items, on engagement, confidence, and whether the laboratory seemed to help, are stored beside "
            "that score and are not folded into it. Comments are optional. The textbook survey has four "
            "Likert items and one optional comment, and no usability score. Students see neither score. Both "
            "groups read the instruments in English, so the sentences match. The Kinyarwanda interface is a "
            "machine draft, and the tests are not written in it."
        ),
        paragraph("3.9 System development tools and techniques", kind="heading", size=28),
        paragraph(
            "The interface is a React application, written in TypeScript and built with Vite. For the study, "
            "an Express server keeps accounts, consent, assignment, tests, events, and the survey in one "
            "SQLite file on the study computer. Passwords are hashed. Logging in sets an httpOnly cookie "
            "that carries a signed token with the user identifier only. Each request then reads the role "
            "from the database, so the browser cannot grant itself one. A hosted classroom copy can keep "
            "accounts in Postgres. The export analysed for this study comes from the study database."
        ),
        paragraph(
            "The tutor answers whatever subject is open. A hosted model is called only when a key is set and "
            "the caller is a signed-in laboratory student or teacher, or has entered the class code. Anyone "
            "else gets a reply drawn from the laboratory notes. A textbook student never sees the tutor, and "
            "the model is not called for that group. A question that asks for a test answer, or that wanders "
            "off the open subject, is refused. A reply that names the correct option is dropped. Limits apply "
            "to each account and to the server as a whole."
        ),
        paragraph("3.10 The tutor confound and logged-out use", kind="heading", size=28),
        paragraph(
            "The laboratory arm has the tutor. The textbook arm does not. If the laboratory group gains more, "
            "that difference cannot be laid on the simulations alone. The tutor may have explained the open "
            "page while the textbook group had only the written notes. The confound will be stated beside any "
            "difference in gain. The tutor refuses a request for a pre-test answer, a post-test answer, or a "
            "multiple-choice key, so what can cross over is extra explanation, not the answers."
        ),
        paragraph(
            "There is a second leak. The simulations run in the browser, so someone who is logged out can "
            "open them. A textbook student might do that, or might keep a classmate’s notes. The activity "
            "log sees logged-in use only. During the session, each student is kept on the account for their "
            "arm, and another screen is noted if it appears. Watching the room narrows the risk. It does not "
            "remove it. The result will be described as a difference between the two activities that were "
            "assigned, not as a pure effect of the simulations."
        ),
        paragraph("3.11 Data analysis plan", kind="heading", size=28),
        paragraph(
            "The comparison is fixed before any class scores are known. The primary outcome is learning gain, "
            "as section 3.15 defines it: the post-test score minus the pre-test score, and only when both "
            "scores exist. H1 expects the laboratory mean to be the larger one. That expectation is about "
            "the sign of the difference. The tests themselves look both ways. Welch’s t-test and the "
            "Mann–Whitney U test are both two-sided, at alpha 0.05. A two-sided p-value does not say which "
            "group was ahead, so the write-up will also give the sign of the laboratory mean gain minus the "
            "textbook mean gain."
        ),
        paragraph(
            "A student with only a pre-test, or only a post-test, stays in the account of the sample and "
            "stays out of the gain test. The write-up will say how many consented, how many have a pre-test "
            "only, and how many have both scores. Active time and the System Usability Scale are secondary. "
            "Active time may be compared with the same rule as gain. The usability score is given for the "
            "laboratory arm only, because the textbook survey has no System Usability Scale."
        ),
        paragraph(
            "Gain scores in each arm are checked with the Shapiro–Wilk test at alpha 0.05 "
            "(Shapiro & Wilk, 1965), and only when that arm has at least three scores. If either arm has "
            "fewer than three, or if either arm does not look normal at alpha 0.05, the comparison is the "
            "two-sided Mann–Whitney U test (Mann & Whitney, 1947). Otherwise it is Welch’s t-test, which "
            "does not assume equal variances (Welch, 1947). If either arm has no complete pair, there is "
            "nothing to compare."
        ),
        paragraph(
            "Cohen’s d is the laboratory mean gain minus the textbook mean gain, divided by the pooled "
            "standard deviation (Cohen, 1988). The standard deviation in each arm uses n − 1. Cohen’s d is "
            "reported when each arm has at least two gain scores. One class can describe that class. It "
            "cannot stand in for the country. Comments on the survey will be grouped by what they are about, "
            "for example a control that was hard to find, or a sentence that was unclear."
        ),
        paragraph("3.12 Ethical considerations", kind="heading", size=28),
        paragraph(
            "Nobody is onboarded, and no score is collected, until the permissions are in hand. Where the "
            "faculty requires it, departmental approval will be sought at INES-Ruhengeri for a study with "
            "school students. Written permission will also be asked of the host school and of the class "
            "teacher. No participant identifier is created before those papers are on file. These are the "
            "conditions for this project. They are not a quotation from an INES regulation."
        ),
        paragraph(
            "The participants are minors. A parent or guardian gives written consent, and the student gives "
            "assent, before an identifier is switched on. The consent screen in the application can be "
            "clicked by the student alone, so that click will not be the trial record. The record is the "
            "guardian’s consent together with the student’s assent. Taking part is voluntary. Refusing does "
            "not change a mark at INES-Ruhengeri or at the host school. Scores are not shown, and they are "
            "not used as a course mark."
        ),
        paragraph(
            "Names and email addresses stay on the login table. The file used for analysis carries "
            "participant identifiers only. The study database and the exports are opened by the researcher "
            "and the supervisor, and by nobody else."
        ),
        paragraph(
            "A student may leave while the study is running. The server has no withdraw button, so the "
            "withdrawal is marked in the database before the gain test, and that student is left out of it. "
            "If the student or the guardian asks for the records to be deleted, those rows are removed from "
            "the database and from any export already made. That deletion is done in the database at the "
            "time. It is not left as a note for later."
        ),
        paragraph(
            "The records stay until the dissertation is submitted, and for 12 months after the defence. The "
            "database and the exports are then deleted. Those 12 months are this project’s own rule, not a "
            "line taken from an INES regulation. No camera video is collected. The geography and chemistry "
            "figures come from the public sources already named. The Kinyarwanda draft is marked as needing "
            "a native speaker. A question from someone who is logged out is not sent to the external model. "
            "The staying-well notes are for the classroom. They are not medical advice."
        ),
        paragraph("3.13 Evaluation plan", kind="heading", size=28),
        paragraph(
            "Three checks are planned. The first is whether the software does what is described here: "
            "registration, login, guardian consent kept apart from the draft click-through, assignment, the "
            "lock on the post-test, a second submit of a test already stored, the textbook gate, the tutor "
            "refusing a test answer, and the export. The second is the gain analysis in section 3.11. The "
            "third is the System Usability Scale for the laboratory group, with the comments from both "
            "groups. Each check has a limit, and the limit will be written down. The learning check cannot "
            "pull the simulations apart from the tutor, for the reason given in section 3.10."
        ),
        paragraph("3.14 Expected outputs", kind="heading", size=28),
        paragraph(
            "By the end there should be the Pixel Hills application, a thirty-item pre-test and post-test "
            "that have been through the checks in section 3.8, the text for guardian consent and student "
            "assent, the two surveys, an export that can be downloaded, a short account of the class that "
            "took part, and the dissertation chapters that follow this proposal. There will also be a list "
            "of Kinyarwanda sentences still waiting on a native speaker."
        ),
        paragraph("3.15 Operational definitions", kind="heading", size=28),
        paragraph(
            "A laboratory student has guardian consent and student assent, and is placed in the interactive "
            "arm. A textbook student has the same permissions and is placed with the written materials. "
            "Learning gain is the post-test score minus the pre-test score, in items correct out of thirty, "
            "and only when both tests were submitted. Active time is time while the browser tab is visible "
            "and the page has been used in the last 60 seconds. The usability score is the 0–100 System "
            "Usability Scale score from the ten standard items. The anonymous identifier is the research "
            "key, such as P-0001. It is not the email address. A withdrawn student has been marked in the "
            "database before the analysis, and is left out of the gain test."
        ),
        paragraph("Proposed schedule", kind="heading", size=28),
        paragraph(
            "Table 2 is the year from here. A working laboratory is already under way in December 2026. "
            "Checking the test, asking the school, running the trial, analysing the scores, and writing the "
            "dissertation are still ahead. The dates will slip if a school cannot host the class in "
            "February, or if the approval takes longer."
        ),
        paragraph("Table 2. Proposed research schedule", kind="caption", size=24),
        table(
            [
                ("Phase", "Main activities", "Period"),
                (
                    "1. Topic and proposal",
                    "Literature reading, proposal writing, and supervisor feedback",
                    "October–November 2026",
                ),
                (
                    "2. System design",
                    "Requirements, architecture, database design, and laboratory screens",
                    "November–December 2026",
                ),
                (
                    "3. Core development",
                    "Accounts, the four subjects, the bilingual interface, and progress storage",
                    "December 2026–January 2027",
                ),
                (
                    "4. Instruments and approval",
                    "Syllabus alignment, supervisor and teacher review, pilot, consent forms, and school permission",
                    "January–February 2027",
                ),
                (
                    "5. School trial",
                    "Guardian consent, student assent, pre-test, supervised activity, post-test, and survey",
                    "February–March 2027",
                ),
                (
                    "6. Analysis and revision",
                    "Export, the comparison set out in section 3.11, and corrections",
                    "March–April 2027",
                ),
                (
                    "7. Final report and defence",
                    "Dissertation writing, plagiarism check, presentation, and submission",
                    "April–May 2027",
                ),
            ],
            (2400, 4638, 2600),
        ),
        paragraph("Estimated budget", kind="heading", size=28),
        paragraph(
            "Table 3 is an estimate in Rwandan francs. The laptop is a personal one and the tools are open "
            "source, so the software itself has no cost. Hosting and the tutor calls are still listed, at "
            "zero, so the zero is on the page. The other amounts may change once the school is known and it "
            "is clear how many copies have to be printed."
        ),
        paragraph("Table 3. Estimated research budget", kind="caption", size=24),
        table(
            [
                ("Item", "Description", "Estimated cost (RWF)"),
                (
                    "Internet and data",
                    "Research downloads and communication during the trial",
                    "50,000",
                ),
                (
                    "Stationery and printing",
                    "Proposal, consent forms, draft chapters, and final copies",
                    "80,000",
                ),
                (
                    "Transport",
                    "Travel between INES-Ruhengeri and the school that hosts the trial",
                    "40,000",
                ),
                (
                    "Computing consumables",
                    "Storage and backup for the database and the export files",
                    "50,000",
                ),
                (
                    "Miscellaneous",
                    "Small unexpected costs during testing and submission",
                    "30,000",
                ),
                (
                    "Web and database hosting",
                    "Study server on a personal laptop. Hosted database at no project charge.",
                    "0",
                ),
                (
                    "Tutor model calls",
                    "Free allowance only. Calls stop if a charge would apply.",
                    "0",
                ),
                ("Total", "", "250,000"),
            ],
            (2800, 4838, 2000),
        ),
        paragraph(
            "Hosting is zero because the study server runs on a personal laptop, and the hosted Postgres "
            "database for classroom accounts comes with the published copy at no charge to the project. The "
            "tutor line is zero because those calls stay inside the free allowance. If a call would cost "
            "money, the model is stopped and the answer comes from the laboratory notes. The total remains "
            "250,000 Rwandan francs."
        ),
        paragraph("REFERENCES", kind="chapter", size=32),
    ]
    for entry in REFERENCES:
        parts.append(paragraph(entry, kind="ref", size=24))
    return "".join(parts)


REFERENCES = [
    "Brooke, J. (1996). SUS: A “quick and dirty” usability scale. In P. W. Jordan, B. Thomas, B. A. Weerdmeester, & I. L. McClelland (Eds.), Usability evaluation in industry (pp. 189–194). Taylor & Francis.",
    "Cohen, J. (1988). Statistical power analysis for the behavioral sciences (2nd ed.). Lawrence Erlbaum Associates.",
    "de Jong, T., Linn, M. C., & Zacharia, Z. C. (2013). Physical and virtual laboratories in science and engineering education. Science, 340(6130), 305–308. https://doi.org/10.1126/science.1230579",
    "Fong-Sam, Y. (2026). The mineral industry of Rwanda. In 2024 Minerals Yearbook (Vol. III, Area reports—International). U.S. Geological Survey. https://pubs.usgs.gov/myb/vol3/2024/myb3-2024-rwanda.pdf",
    "Mann, H. B., & Whitney, D. R. (1947). On a test of whether one of two random variables is stochastically larger than the other. The Annals of Mathematical Statistics, 18(1), 50–60. https://doi.org/10.1214/aoms/1177730491",
    "Ministry of Education. (2015). Curriculum framework: Pre-primary to upper secondary education. Rwanda Education Board.",
    "National Center for Biotechnology Information. (n.d.). Periodic table of elements. PubChem. Retrieved December 12, 2026, from https://pubchem.ncbi.nlm.nih.gov/periodic-table/",
    "National Institute of Statistics of Rwanda. (2023). Fifth Rwanda Population and Housing Census, 2022: Main indicators report (ISBN 978-99977-43-09-1). https://statistics.gov.rw/sites/default/files/documents/2025-02/RPHC5_MainIndicatorsReport_Final.pdf",
    "National Institute of Statistics of Rwanda. (2026). Seasonal Agricultural Survey: Season A, March 2026. https://statistics.gov.rw/sites/default/files/documents/2026-04/SAS%202026%20Season%20A%20_Final%20Report.pdf",
    "National Oceanic and Atmospheric Administration. (n.d.). WMO climate normals. National Centers for Environmental Information. Retrieved December 12, 2026, from https://www.ncei.noaa.gov/products/wmo-climate-normals",
    "Runfola, D., Anderson, A., Baier, H., Crittenden, M., Dowker, E., Fuhrig, S., Goodman, S., Grimsley, G., Layko, R., Melville, G., Mulder, M., Oberman, R., Panganiban, J., Peck, A., Seitz, L., Shea, S., Slevin, H., Youngerman, R., & Hobbs, L. (2020). geoBoundaries: A global database of political administrative boundaries. PLOS ONE, 15(4), Article e0231866. https://doi.org/10.1371/journal.pone.0231866",
    "Rutten, N., van Joolingen, W. R., & van der Veen, J. T. (2012). The learning effects of computer simulations in science education. Computers & Education, 58(1), 136–153. https://doi.org/10.1016/j.compedu.2011.07.017",
    "Rwanda Education Board. (2015a). Advanced level chemistry syllabus. https://www.cur.ac.rw/mis/main/library/documents/book_file/A-_level__competency_-based_chemistry_syllabus_-October______2015%20(1).pdf",
    "Rwanda Education Board. (2015b). Competence-based curriculum: Summary of curriculum framework pre-primary to upper secondary. Ministry of Education. Retrieved December 12, 2026, from https://www.cur.ac.rw/mis/main/library/documents/book_file/digital-63f49bc5eeafa8.81233706.pdf",
    "Rwanda Energy Group. (2024). Annual report for the fiscal year 2023/2024. https://reg.rw/fileadmin/user_upload/REG_Annual_Report_2023-24FY.pdf",
    "Rwanda Utilities Regulatory Authority. (2025). Decision N°01/BD/ER-ENERGY/RURA/2025 of 14 September 2025 revising the end-user electricity tariffs in Rwanda. https://www.rura.rw/fileadmin/user_upload/RURA/Documents/Sectors/Energy/Regulatory_Instruments/Energy_Board_Decisions/Decision_revising_the_end_user_electricity_tariffs_in_Rwanda_effective_October_2025.pdf",
    "Shapiro, S. S., & Wilk, M. B. (1965). An analysis of variance test for normality (complete samples). Biometrika, 52(3/4), 591–611. https://doi.org/10.1093/biomet/52.3-4.591",
    "Welch, B. L. (1947). The generalization of “Student’s” problem when several different population variances are involved. Biometrika, 34(1/2), 28–35. https://doi.org/10.1093/biomet/34.1-2.28",
]

# In-text forms that must appear, paired with the start of the reference.
CITATIONS = [
    ("Brooke, 1996", "Brooke, J. (1996)"),
    ("Cohen, 1988", "Cohen, J. (1988)"),
    ("de Jong et al., 2013", "de Jong, T."),
    ("Fong-Sam, 2026", "Fong-Sam, Y. (2026)"),
    ("Mann & Whitney, 1947", "Mann, H. B."),
    ("National Center for Biotechnology Information, n.d.", "National Center for Biotechnology Information"),
    ("National Institute of Statistics of Rwanda, 2023", "National Institute of Statistics of Rwanda. (2023)"),
    ("National Institute of Statistics of Rwanda, 2026", "National Institute of Statistics of Rwanda. (2026)"),
    ("National Oceanic and Atmospheric Administration, n.d.", "National Oceanic and Atmospheric Administration"),
    ("Runfola et al., 2020", "Runfola, D."),
    ("Rutten et al., 2012", "Rutten, N."),
    ("Ministry of Education, 2015", "Ministry of Education. (2015)"),
    ("Rwanda Education Board, 2015a", "Rwanda Education Board. (2015a)"),
    ("Rwanda Education Board, 2015b", "Rwanda Education Board. (2015b)"),
    ("Rwanda Energy Group, 2024", "Rwanda Energy Group. (2024)"),
    ("Rwanda Utilities Regulatory Authority, 2025", "Rwanda Utilities Regulatory Authority. (2025)"),
    ("Shapiro & Wilk, 1965", "Shapiro, S. S."),
    ("Welch, 1947", "Welch, B. L. (1947)"),
]


COVER_SECT = """<w:sectPr>
<w:type w:val="nextPage"/>
<w:pgSz w:w="11906" w:h="16838"/>
<w:pgMar w:left="1134" w:right="1134" w:gutter="0" w:header="0" w:top="1134" w:footer="0" w:bottom="1134"/>
<w:formProt w:val="false"/>
<w:textDirection w:val="lrTb"/>
<w:docGrid w:type="default" w:linePitch="600" w:charSpace="32768"/>
</w:sectPr>"""

BODY_SECTION = """<w:sectPr>
<w:headerReference w:type="default" r:id="rId16"/>
<w:footerReference w:type="default" r:id="rId17"/>
<w:pgSz w:w="11906" w:h="16838"/>
<w:pgMar w:left="1134" w:right="1134" w:gutter="0" w:header="567" w:top="1418" w:footer="567" w:bottom="1134"/>
<w:pgNumType w:start="1" w:fmt="decimal"/>
<w:formProt w:val="false"/>
<w:textDirection w:val="lrTb"/>
<w:docGrid w:type="default" w:linePitch="360" w:charSpace="0"/>
</w:sectPr>"""


def check_citations(xml_text: str) -> None:
    text = xml_text.replace("&amp;", "&").replace("&lt;", "<").replace("&gt;", ">")
    body, _, refs = text.partition("REFERENCES")
    missing = []
    for cite, ref_start in CITATIONS:
        if cite not in body:
            missing.append(f"in-text missing: {cite}")
        if ref_start not in refs:
            missing.append(f"reference missing: {ref_start}")
    if missing:
        raise SystemExit("Citation check failed:\n" + "\n".join(missing))
    import re

    found = set(re.findall(r"\(([^)]*(?:\d{4}|n\.d\.))\)", body))
    known = {cite for cite, _ in CITATIONS}
    unknown = []
    for group in found:
        for part in (piece.strip() for piece in group.split(";")):
            if part not in known:
                unknown.append(part)
    if unknown:
        raise SystemExit("Unlisted in-text citations:\n" + "\n".join(unknown))



def _paragraph_bounds(xml: str, index: int) -> tuple[int, int]:
    start = max(xml.rfind("<w:p>", 0, index), xml.rfind("<w:p ", 0, index))
    end = xml.find("</w:p>", index)
    if start < 0 or end < 0:
        raise SystemExit("Paragraph bounds were not found")
    return start, end + len("</w:p>")


def _paragraph_text(xml: str, start: int, end: int) -> str:
    import re

    return "".join(re.findall(r"<w:t[^>]*>([^<]*)</w:t>", xml[start:end])).strip()


def clean_cover(xml: str) -> str:
    """Drop the stray equals sign, the clipped second contact block, and the fallback title."""
    equals_at = xml.find("<w:t>=</w:t>")
    if equals_at < 0:
        raise SystemExit("Stray equals paragraph was not found")
    start, end = _paragraph_bounds(xml, equals_at)
    if _paragraph_text(xml, start, end) != "=":
        raise SystemExit("Equals paragraph was not a stray mark")
    xml = xml[:start] + xml[end:]

    yahoo = "inesruhengeri@yahoo.fr"
    removed = 0
    while yahoo in xml:
        at = xml.find(yahoo)
        info = xml.rfind("info@ines.ac.rw", 0, at)
        bp = xml.rfind(">B.P. 155 </w:t>", info, at)
        if bp < 0:
            raise SystemExit("Lower contact block was not found")
        block_start, _ = _paragraph_bounds(xml, bp)
        web = xml.find("www.ines.ac.rw", at)
        if web < 0:
            raise SystemExit("Lower contact website was not found")
        _, block_end = _paragraph_bounds(xml, web)
        chunk = xml[block_start:block_end]
        if yahoo not in chunk or "info@ines.ac.rw" in chunk:
            raise SystemExit("Contact deletion would remove the official block")
        xml = xml[:block_start] + xml[block_end:]
        removed += 1
    if removed != 2:
        raise SystemExit(f"Expected to remove two lower contact blocks, removed {removed}")

    first = xml.find(TITLE)
    second = xml.find(TITLE, first + len(TITLE))
    chapter_at = xml.find("CHAPTER 1")
    if first < 0 or second < 0 or second > chapter_at:
        raise SystemExit("Duplicate cover title was not found")
    xml = xml[:second] + xml[second + len(TITLE) :]

    if xml.count("info@ines.ac.rw") != 2:
        raise SystemExit("Official email was not kept once in each letterhead copy")
    if xml.count(">B.P. 155 Ruhengeri") != 2:
        raise SystemExit("Official postal line was not kept")
    if "Scientia et Lux" not in xml:
        raise SystemExit("Logo motto was removed")
    if xml[:chapter_at].count(TITLE) != 1:
        raise SystemExit("Cover title is still duplicated")
    return xml


def patch_cover(xml: str) -> str:
    title_old = (
        "<w:t>SL</w:t></w:r><w:r><w:rPr><w:b/><w:bCs/><w:smallCaps/>"
        '<w:sz w:val="36"/><w:szCs w:val="36"/></w:rPr><w:t>L</w:t></w:r><w:r>'
        '<w:rPr><w:b/><w:bCs/><w:smallCaps/><w:sz w:val="36"/><w:szCs w:val="36"/></w:rPr>'
        "<w:t>: An AI-Assisted Platform for Learning Rwandan and American Sign Language</w:t>"
    )
    title_new = f"<w:t>{esc(TITLE)}</w:t>"
    count = xml.count(title_old)
    if count != 2:
        raise SystemExit(f"Expected the cover title twice, found {count}")
    xml = xml.replace(title_old, title_new)
    xml = xml.replace(">SOFTWEARE ENGINEER</w:t>", ">SOFTWARE ENGINEERING</w:t>", 1)
    xml = xml.replace(">Emad Siddig Ahmed Farah</w:t>", ">Mohammad Abdulmageed Mohammad Ahmad</w:t>", 1)
    xml = xml.replace(">30583</w:t>", ">30052</w:t>", 1)
    supervisor_old = (
        "<w:t>D</w:t></w:r><w:r><w:rPr><w:b/><w:color w:themeColor=\"dark1\" w:val=\"000000\"/>"
        '<w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr><w:t xml:space="preserve">r.Adria </w:t></w:r>'
        '<w:r><w:rPr><w:b/><w:color w:themeColor="dark1" w:val="000000"/>'
        '<w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr><w:t>NIRERE</w:t>'
    )
    supervisor_new = "<w:t>Severin NGARUYINTWARI</w:t>"
    if supervisor_old not in xml:
        raise SystemExit("Supervisor run was not found")
    xml = xml.replace(supervisor_old, supervisor_new, 1)
    for gone in ("Emad", "30583", "NIRERE", "SOFTWEARE"):
        if gone in xml:
            raise SystemExit(f"Old cover text still present: {gone}")
    for needed in ("Mohammad Abdulmageed Mohammad Ahmad", ">30052</w:t>", "Severin NGARUYINTWARI", "SOFTWARE ENGINEERING", TITLE):
        if needed not in xml:
            raise SystemExit(f"Cover text missing: {needed}")
    return xml


def build() -> None:
    chapter = body_xml()
    check_citations(chapter)
    if not SOURCE.is_file():
        raise SystemExit(f"Missing source proposal: {SOURCE}")
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(SOURCE) as zin:
        xml = zin.read("word/document.xml").decode("utf-8")
        xml = clean_cover(patch_cover(xml))
        marker = "CHAPTER 1 : GENERAL INRODUCTION"
        idx = xml.find(marker)
        if idx < 0:
            raise SystemExit("Chapter heading was not found")
        start = xml.rfind("<w:p>", 0, idx)
        end = xml.rfind("<w:sectPr>")
        if start < 0 or end < start:
            raise SystemExit("Could not locate the chapter span")
        # End the cover on the date paragraph. A following empty paragraph plus the
        # original manual page break was opening a blank page before the chapter.
        xml = xml[:start] + chapter + BODY_SECTION + xml[end + len("<w:sectPr>") :]
        page_break = '<w:r><w:br w:type="page"/></w:r>'
        if page_break not in xml:
            raise SystemExit("Cover page break was not found")
        xml = xml.replace(page_break, "", 1)
        br_at = xml.find("Musanze,")
        if br_at < 0:
            raise SystemExit("Date line was not found")
        import re

        paragraph_end = xml.find("</w:p>", br_at) + len("</w:p>")
        depth = 0
        paragraph_start = None
        for token in reversed(list(re.finditer(r"</w:p>|<w:p[ >]", xml[:paragraph_end]))):
            if token.group(0).startswith("</"):
                depth += 1
            else:
                depth -= 1
                if depth == 0:
                    paragraph_start = token.start()
                    break
        if paragraph_start is None:
            raise SystemExit("Date paragraph was not found")
        paragraph = xml[paragraph_start:paragraph_end]
        close_props = paragraph.find("</w:pPr>")
        if close_props < 0:
            raise SystemExit("Date paragraph has no properties")
        paragraph = paragraph[:close_props] + COVER_SECT + paragraph[close_props:]
        xml = xml[:paragraph_start] + paragraph + xml[paragraph_end:]
        # The slice kept the old sectPr children after the replacement tag's end.
        # BODY_SECTION already includes a full sectPr, and the tail still has the old inner tags
        # plus </w:sectPr>. Remove the old inner section properties.
        close = xml.rfind("</w:sectPr>")
        # BODY_SECTION ends with </w:sectPr>, then the old inner xml remains until the original close.
        injected_at = xml.find(BODY_SECTION)
        if injected_at < 0:
            raise SystemExit("Body section was not inserted")
        after = injected_at + len(BODY_SECTION)
        # Tail should be old sectPr internals then </w:sectPr></w:body>...
        tail = xml[after:]
        if "</w:sectPr>" not in tail:
            raise SystemExit("Original section close was lost")
        xml = xml[:after] + tail[tail.find("</w:sectPr>") + len("</w:sectPr>") :]
        if xml.count("<w:sectPr>") != 2:
            raise SystemExit(f"Expected 2 sections, found {xml.count('<w:sectPr>')}")
        if "rId16" not in xml or "rId17" not in xml:
            raise SystemExit("Header or footer reference missing")
        for gone in ("Sign Language", "INRODUCTION", "Emad", "NIRERE", "SOFTWEARE"):
            if gone in xml:
                raise SystemExit(f"Old proposal text still present: {gone}")

        content_types = zin.read("[Content_Types].xml").decode("utf-8")
        header_override = (
            '<Override PartName="/word/header1.xml" '
            'ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>'
        )
        footer_override = (
            '<Override PartName="/word/footer1.xml" '
            'ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>'
        )
        content_types = content_types.replace("</Types>", header_override + footer_override + "</Types>")
        rels = zin.read("word/_rels/document.xml.rels").decode("utf-8")
        rels = rels.replace(
            "</Relationships>",
            '<Relationship Id="rId16" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>'
            '<Relationship Id="rId17" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>'
            "</Relationships>",
        )
        with zipfile.ZipFile(OUTPUT, "w", compression=zipfile.ZIP_DEFLATED) as zout:
            for item in zin.infolist():
                data = zin.read(item.filename)
                if item.filename == "word/document.xml":
                    data = xml.encode("utf-8")
                elif item.filename == "[Content_Types].xml":
                    data = content_types.encode("utf-8")
                elif item.filename == "word/_rels/document.xml.rels":
                    data = rels.encode("utf-8")
                zout.writestr(item, data)
            zout.writestr("word/header1.xml", header_xml().encode("utf-8"))
            zout.writestr("word/footer1.xml", footer_xml().encode("utf-8"))
    print(f"Wrote {OUTPUT} ({OUTPUT.stat().st_size} bytes)")


if __name__ == "__main__":
    build()
