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
            "of that aim, and the senior science syllabuses expect students to investigate chemical reactions, "
            "living systems, and physical laws (Rwanda Education Board, 2015). A physical laboratory is still "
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
            "Physics has ten: projectile motion, gravity on Earth, the Moon, and Mars, simple machines, energy, "
            "a simple circuit, a household electricity bill, magnetism, waves, sound, and optics. Geography has "
            "eight laboratories on Rwanda: the map, a relief model, population, climate, farming, resources, "
            "volcanoes and earthquakes, and past landscapes. The counts are the laboratories a student can open "
            "in the application, not a promise that every syllabus unit is covered."
        ),
        paragraph(
            "The geography laboratories use published figures. The Fifth Rwanda Population and Housing Census "
            "counted 13,246,394 people in August 2022, up from 10,515,973 in 2012, an average annual growth of "
            "2.3 percent (National Institute of Statistics of Rwanda, 2023). Season A of 2026, from September "
            "2025 to February 2026, estimated national production at 1,331,143 tonnes of banana, 675,768 tonnes "
            "of sweet potato, 491,564 tonnes of Irish potato, and 488,622 tonnes of maize. Irish potato was "
            "highest in Nyabihu, Rubavu, Musanze, and Burera. Maize was highest in the Eastern Province, "
            "particularly Nyagatare, Kirehe, Gatsibo, and Kayonza (National Institute of Statistics of Rwanda, 2026). "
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
            "longer measure what the student learned. Pixel Hills is proposed as a platform that keeps the "
            "laboratory and the test apart: the same items are given before and after study, the score is not "
            "shown, and the tutor refuses a test answer."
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
            "b. To implement the nine chemistry, eight biology, ten physics, and eight geography laboratories described above.",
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
            "H1: The laboratory group will have a higher mean learning gain than the textbook group. Learning gain is the post-test score minus the pre-test score, and only when both scores exist."
        ),
        paragraph(
            "H2: The laboratory group will record more active time during the study activity than the textbook group."
        ),
        paragraph(
            "H3: Laboratory-group students will complete the System Usability Scale. The study will report the 0–100 score and will keep the three extra opinion items outside that score. There is no single pass mark in this proposal."
        ),
        paragraph(
            "The school trial will test these statements. The results may support them, weaken them, or show that the sample was too small to tell. A working piece of software is not, by itself, support for H1."
        ),
        paragraph("1.6 Choice of the study", kind="heading", size=28),
        paragraph(
            "The topic fits a final-year software engineering project at INES-Ruhengeri. It requires an interface, "
            "a database, classroom accounts, and a study design that can be checked. The student can build it "
            "with a laptop, a browser, and open-source tools. No special laboratory hardware is required for "
            "the software itself."
        ),
        paragraph(
            "The comparison is worth doing because the curriculum already asks for investigation "
            "(Rwanda Education Board, 2015), and because the research on simulations is favourable but not "
            "automatic (de Jong et al., 2013; Rutten et al., 2012). Pixel Hills is a local test of that claim, "
            "on topics a Rwandan secondary class actually sits, with instruments that do not reveal the answers."
        ),
        paragraph("1.7 Significance of the study", kind="heading", size=28),
        paragraph(
            "For students, the platform offers a way to change a coefficient, a launch angle, or a body system "
            "and see what follows, including when the school has no stocked bench that week. For a teacher, it "
            "offers one set of notes for a laboratory class and another for a textbook class, plus a tutor that "
            "will not complete the test. For a later student at INES-Ruhengeri, the accounts, the tests, and "
            "the export are already separated, so a new laboratory can be added without rebuilding the study."
        ),
        paragraph(
            "The geography laboratories also give a class a checked set of national figures: the 2022 census, "
            "Season A 2026 crop production, the October 2025 household tariff, the June 2024 installed "
            "capacity, and the 2024 mineral totals cited above. Those pages are teaching materials. They are "
            "not the outcome measure of the quasi-experiment."
        ),
        paragraph("1.8 Delimitation of the study", kind="heading", size=28),
        paragraph(
            "The tested topics are chemical reactions, projectile motion, and human body systems. Each test has "
            "ten items, thirty in all. Geography is a learning module, not a tested arm. The trial is one "
            "secondary class that agrees to take part, reached from INES-Ruhengeri in Musanze. It is not a "
            "national sample, and it will not be reported as one."
        ),
        paragraph(
            "A logged-in textbook student cannot open biology, physics, or the chemistry experiments "
            "(balancing, prediction, pH, titration, and the reaction bench). The periodic table, element "
            "comparison, molecules, the lab-tool notes, and the geography pages stay available. A visitor who "
            "is not logged in can still open the simulations, because those pages run in the browser. The "
            "study rules do not."
        ),
        paragraph(
            "The virtual laboratory does not teach a student how to light a Bunsen burner or read a real "
            "burette. The Kinyarwanda interface is not yet a reviewed translation. The tutor is an explanation "
            "of the open subject, not a marker and not a doctor. The staying-well page says it is not a diagnosis."
        ),
        paragraph("1.9 Methodology", kind="heading", size=28),
        paragraph("1.9.1 Research design", kind="heading", size=24),
        paragraph(
            "The project is design-and-evaluate. The software is built first. The learning claim is then "
            "examined as a quasi-experiment: the same pre-test, a different study activity, then the same "
            "post-test. Students are not randomly sampled from every school in Rwanda. Assignment to the "
            "laboratory arm or the textbook arm is either balanced, so the next student joins the smaller arm, "
            "or manual, so a whole class can be placed in one arm. A tie in the balanced rule is a coin flip. "
            "A later move of one participant is recorded as manual. Because a whole class may share one arm, "
            "the design is quasi-experimental even when individuals are balanced."
        ),
        paragraph("1.9.2 Study area", kind="heading", size=24),
        paragraph(
            "The software is designed and written at INES-Ruhengeri, Musanze. The trial itself needs a "
            "secondary class. The class will be one that the student can visit from Musanze and whose school "
            "agrees, in writing, to host the session. No school is named in this proposal, because none has "
            "yet been asked."
        ),
        paragraph("1.9.3 Source of data", kind="heading", size=24),
        paragraph(
            "Primary data will be the pre-test and post-test scores, the activity log, and the survey. "
            "Secondary data are the published series already built into the laboratories: the 2022 census "
            "main indicators (National Institute of Statistics of Rwanda, 2023), the Season A 2026 agricultural "
            "survey, Table 15 (National Institute of Statistics of Rwanda, 2026), the October 2025 end-user "
            "tariff decision (Rwanda Utilities Regulatory Authority, 2025), the Rwanda Energy Group annual "
            "report for the year ending June 2024 (Rwanda Energy Group, 2024), the Rwanda chapter of the 2024 "
            "Minerals Yearbook (Fong-Sam, 2026), geoBoundaries (Runfola et al., 2020), the PubChem periodic "
            "table (National Center for Biotechnology Information, n.d.), and the WMO climate normals "
            "(National Oceanic and Atmospheric Administration, n.d.). District area used for population "
            "density is measured from the geoBoundaries outline and includes lake water inside the district, "
            "so a density figure is approximate."
        ),
        paragraph("1.9.4 Population, sampling, and sample size", kind="heading", size=24),
        paragraph(
            "The population of interest is senior secondary students who are studying the tested topics. The "
            "sample will be purposive: the students in the class that agrees to take part. The number is "
            "whatever that class contains. One class is enough to try the consent form, the tests, the two "
            "activities, and the survey. It is not enough to estimate an effect for the country. The report "
            "will give the number who consented, the number who submitted each test, and the number who "
            "finished the survey, and it will not fill gaps with invented respondents."
        ),
        paragraph("1.9.5 Techniques of data collection", kind="heading", size=24),
        paragraph(
            "A student registers, reads the consent text, and posts the consent version. The first acceptance "
            "creates an anonymous identifier such as P-0001. A later acceptance of a new consent version adds "
            "a consent row and does not change the group. The pre-test is taken once. Starting it stores the "
            "order of questions and the order of options. The browser receives the prompts and the shuffled "
            "choices. It does not receive the correct index or the explanation. The post-test uses the same "
            "question identifiers in a new order. It unlocks only after the pre-test is submitted, and it can "
            "be submitted once. The student sees that the test was submitted, not the score and not the answers."
        ),
        paragraph(
            "Between the tests, the laboratory group uses the interactive modules and the textbook group uses "
            "the written study materials. Both can send activity events. Active time counts only while the tab "
            "is visible and the page has been used in the last 60 seconds. The quiz clock is different: it is "
            "submit time minus start time, including time away from the page. After the post-test, the survey "
            "unlocks. One response is stored. Sending it marks the participant as completed."
        ),
        paragraph("1.9.6 Instruments", kind="heading", size=24),
        paragraph(
            "The outcome test has thirty multiple-choice items, ten on chemical reactions, ten on projectile "
            "motion, and ten on human body systems. The same items are used before and after, in a new order. "
            "Practice tests are separate, can be repeated, and are left out of the research export."
        ),
        paragraph(
            "The laboratory survey begins with the ten System Usability Scale items. Their wording is left as "
            "Brooke wrote it, because a changed sentence is no longer the standard scale (Brooke, 1996). The "
            "server turns those ten items into a score from 0 to 100. Three further Likert items, on engagement, "
            "confidence, and whether the laboratory seemed to help, are stored and are not part of that score. "
            "Comments are optional. The textbook survey has four Likert items and one optional comment. It has "
            "no usability score. Students do not see either score."
        ),
        paragraph("1.9.7 System development tools and techniques", kind="heading", size=24),
        paragraph(
            "The interface is a React application written in TypeScript and built with Vite. In the study "
            "setup, an Express server stores accounts, consent, assignment, tests, events, and the survey in "
            "one SQLite file. Passwords are hashed. A login sets an httpOnly cookie that carries a signed "
            "token with the user identifier only. Each request reads the role from the database, so the browser "
            "cannot grant itself a role. A hosted classroom copy can keep accounts in Postgres. Consent, the "
            "tests, the survey, and the research export still belong to the study server."
        ),
        paragraph(
            "The tutor answers the subject that is open. A hosted model is called only when a key is configured "
            "and the caller is a signed-in laboratory student or teacher, or has entered the class code. "
            "Everyone else receives a reply from the laboratory notes. A textbook student does not see the "
            "tutor, and the model is not called for that group. A question that asks for a test answer, or "
            "that leaves the open subject, is refused before or instead of a model reply. A reply that names "
            "a correct option is discarded. Limits apply per account and for the whole server, so one visitor "
            "cannot spend the model’s allowance."
        ),
        paragraph("1.9.8 Data processing and analysis", kind="heading", size=24),
        paragraph(
            "The research export uses participant identifiers, not names or emails. Gain is the post-test score "
            "minus the pre-test score, and only when both exist. Means use submitted tests. The sample standard "
            "deviation uses n − 1 and needs at least two scores."
        ),
        paragraph(
            "The analysis script prints those summaries, then checks whether the gain scores in each arm look "
            "normal with the Shapiro–Wilk test at alpha 0.05 (Shapiro & Wilk, 1965). If both arms look normal "
            "and each has at least three scores, the script compares them with Welch’s t-test, which does not "
            "assume equal variances (Welch, 1947). Otherwise it uses the Mann–Whitney U test "
            "(Mann & Whitney, 1947). It also reports Cohen’s d for the laboratory mean gain minus the textbook "
            "mean gain, using the pooled standard deviation (Cohen, 1988). With one class, these tests describe "
            "that class. They do not license a national conclusion. Comments on the survey will be grouped by "
            "theme, such as a control that was hard to find or a sentence that was unclear."
        ),
        paragraph("1.9.9 Ethical considerations", kind="heading", size=24),
        paragraph(
            "Participation is voluntary. The consent text states the purpose, and a wrong consent version is "
            "rejected. Students may stop. Scores are not shown to them and are not a course mark at "
            "INES-Ruhengeri or at the host school. The analysis file does not contain names or emails. The "
            "login table and the research tables meet only on the server."
        ),
        paragraph(
            "Camera video is not collected. The geography and chemistry figures are cited from the public "
            "sources named above, and the map licence is Creative Commons Attribution 4.0. The Kinyarwanda "
            "draft is labelled as needing review, so a reader is not told that a machine sentence is an "
            "official translation. The tutor does not send an anonymous visitor’s question to the external "
            "model. The staying-well notes are classroom information, not medical advice."
        ),
        paragraph("1.9.10 Evaluation plan", kind="heading", size=24),
        paragraph(
            "Evaluation has three layers. First, functional checks cover registration, login, consent, "
            "assignment, the lock on the post-test, a second submit of a test that was already stored, the "
            "textbook gate, the tutor’s refusal of a test answer, and the export. Second, the learning "
            "comparison is the gain analysis in section 1.9.8. Third, usability is the System Usability Scale "
            "for the laboratory group, plus the optional comments from both groups. Each layer will state what "
            "it cannot show."
        ),
        paragraph("1.9.11 Expected outputs", kind="heading", size=24),
        paragraph(
            "The study will produce the Pixel Hills web application, the thirty-item pre-test and post-test, "
            "the consent text and the two surveys, an export that a researcher can download, a short analysis "
            "of the class that takes part, and this proposal’s successor chapters in the dissertation. It will "
            "also leave a list of Kinyarwanda sentences that still need a native-speaker review."
        ),
        paragraph("1.9.12 Operational definitions", kind="heading", size=24),
        paragraph(
            "A laboratory student is a consented participant assigned to the interactive arm. A textbook "
            "student is a consented participant assigned to the written materials. Learning gain is post-test "
            "minus pre-test, in items correct out of thirty, and only when both tests were submitted. Active "
            "time is time while the browser tab is visible and the page has been used in the last 60 seconds. "
            "The usability score is the 0–100 System Usability Scale score from the ten standard items. The "
            "anonymous identifier is the research key, such as P-0001, and it is not the email address."
        ),
        paragraph("1.10 Organization of the study", kind="heading", size=28),
        paragraph(
            "The final dissertation will have five chapters. Chapter 1 introduces the background, the problem, "
            "the objectives, the questions, the hypotheses, the limits, and the methodology. Chapter 2 reviews "
            "the literature on virtual laboratories, usability measurement, and the Rwandan curriculum and "
            "data sources used here. Chapter 3 presents the methodology in full. Chapter 4 reports what the "
            "software did and what the class scores showed. Chapter 5 gives the conclusion and the "
            "recommendations. References and appendices, including the consent text and the test items, follow "
            "the chapters."
        ),
        paragraph("1.11 Conceptual framework", kind="heading", size=28),
        paragraph(
            "The framework has three columns. The inputs are the competence-based topics and the public "
            "datasets. Pixel Hills turns those inputs into laboratories, a tutor that stays on the open "
            "subject, and a study path that gives both groups the same tests. The outputs are learning gain, "
            "active time, and, for the laboratory group, a usability score. Table 1 states the same path in "
            "short form. A broken link in any column, for example a tutor that reveals an answer, would make "
            "the output unusable as evidence."
        ),
        paragraph("Table 1: Conceptual framework of the study.", kind="caption", size=24),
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
        paragraph("1.12 Schedule", kind="heading", size=28),
        paragraph(
            "Table 2 covers the academic year. Design and a working laboratory are already underway in "
            "December 2026. The school trial, the analysis, and the dissertation are still ahead. Dates may "
            "shift if a school cannot host the class in February."
        ),
        paragraph("Table 2: Proposed research schedule.", kind="caption", size=24),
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
                    "4. Study instruments",
                    "Consent, tests, survey, group assignment, and tutor limits",
                    "January–February 2027",
                ),
                (
                    "5. School trial",
                    "Consent, pre-test, study activity, post-test, and survey with one class",
                    "February–March 2027",
                ),
                (
                    "6. Analysis and revision",
                    "Export, descriptive statistics, comparison test, and corrections",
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
        paragraph("1.13 Budget", kind="heading", size=28),
        paragraph(
            "Table 3 is an estimate in Rwandan francs. A personal laptop and open-source tools keep the "
            "software cost at zero. The figures may change once the host school and the number of printed "
            "copies are known."
        ),
        paragraph("Table 3: Estimated research budget.", kind="caption", size=24),
        table(
            [
                ("Item", "Description", "Estimated cost (RWF)"),
                (
                    "Internet and data",
                    "Research downloads, hosting checks, and communication during the trial",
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
                ("Total", "", "250,000"),
            ],
            (2400, 5238, 2000),
        ),
        paragraph("1.14 References", kind="heading", size=28),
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
    "National Center for Biotechnology Information. (n.d.). Periodic table of elements. PubChem. https://pubchem.ncbi.nlm.nih.gov/periodic-table/",
    "National Institute of Statistics of Rwanda. (2023). Fifth Rwanda Population and Housing Census, 2022: Main indicators report. https://www.statistics.gov.rw/publication/main_indicators_2022",
    "National Institute of Statistics of Rwanda. (2026). Seasonal Agricultural Survey, Season A 2026. https://statistics.gov.rw/sites/default/files/documents/2026-04/SAS%202026%20Season%20A%20_Final%20Report.pdf",
    "National Oceanic and Atmospheric Administration. (n.d.). WMO climate normals. National Centers for Environmental Information. https://www.ncei.noaa.gov/products/wmo-climate-normals",
    "Runfola, D., Anderson, A., Baier, H., Crittenden, M., Dowker, E., Fuhrig, S., Goodman, S., Grimsley, G., Layko, R., Melville, G., Mulder, M., Oberman, R., Panganiban, J., Peck, A., Seitz, L., Shea, S., Slevin, H., Youngerman, R., & Hobbs, L. (2020). geoBoundaries: A global database of political administrative boundaries. PLOS ONE, 15(4), Article e0231866. https://doi.org/10.1371/journal.pone.0231866",
    "Rutten, N., van Joolingen, W. R., & van der Veen, J. T. (2012). The learning effects of computer simulations in science education. Computers & Education, 58(1), 136–153. https://doi.org/10.1016/j.compedu.2011.07.017",
    "Rwanda Education Board. (2015). Competence-based curriculum: Summary of curriculum framework pre-primary to upper secondary. Ministry of Education. https://www.cur.ac.rw/mis/main/library/documents/book_file/digital-63f49bc5eeafa8.81233706.pdf",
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
    ("Rwanda Education Board, 2015", "Rwanda Education Board. (2015)"),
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
    body, _, refs = text.partition("1.14 References")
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
        xml = patch_cover(xml)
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
