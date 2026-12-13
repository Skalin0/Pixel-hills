#!/usr/bin/env python3
"""Fill the INES Computer Science proposal-slide template for Pixel Hills.

The department deck is eight slides and about five minutes. This script copies
that file and replaces placeholder text only, so the layout stays put.
"""

from __future__ import annotations

import shutil
import zipfile
from pathlib import Path

SOURCE = Path(
    "/home/ubuntu/.cursor/projects/workspace/uploads/"
    "INES_Ruhengeri_CS_Depart_Dissertation_Proposal_Template_f80a.pptx"
)
OUTPUT = Path("/workspace/docs/Pixel-Hills-Predefence.pptx")

# Exact placeholder text -> replacement. Each key must occur once.
SLIDES: dict[str, dict[str, str]] = {
    "ppt/slides/slide1.xml": {
        "Option: [Enter your option]": "Option: Software Engineering",
        "[Enter your dissertation title]": "Pixel Hills: A Bilingual Virtual Laboratory",
        "[Case study, deployment site, or test environment, if applicable]": (
            "One secondary class, reached from Musanze"
        ),
        "Presented by [Full name]": "Presented by Mohammad Abdulmageed Mohammad Ahmad",
        "Registration number: [Enter registration number]": "Registration number: 25/30052",
        "Supervisor: [Enter name]": "Supervisor: Severin NGARUYINTWARI",
    },
    "ppt/slides/slide2.xml": {
        "[Who faces the problem, and where does it occur?]": (
            "Senior science classes in Rwanda are asked to investigate, not only to memorise [1]."
        ),
        "[How do people handle the task today?]": (
            "When the bench has no apparatus, the lesson falls back on the textbook."
        ),
        "[What specific difficulty occurs, and what evidence supports it?]": (
            "Students cannot change a variable and see the result, so a busy screen is not learning."
        ),
    },
    "ppt/slides/slide3.xml": {
        "Published study [1]": "Published study [2]",
        "[What did the study develop, test, or find?]": (
            "de Jong et al.: virtual labs help concepts best beside a real bench, not instead of one."
        ),
        "[Compare a real system, network design, or IoT deployment with your proposal.]": (
            "Rutten et al. [3]: simulations can raise lab learning; the lesson around the screen decides the gain."
        ),
        "[What need remains unmet in your setting? How did you verify it?]": (
            "No bilingual lab here hides the test answers and uses Rwanda’s own figures."
        ),
        "[What will you develop, deploy, or configure to address the gap?]": (
            "Pixel Hills, 35 browser labs, two study arms, and a tutor that will not give the key."
        ),
    },
    "ppt/slides/slide4.xml": {
        "[What feature, method, or adaptation addresses the gap?]": (
            "Same 30 items before and after. Only the lab arm uses the simulations and the tutor."
        ),
        "[Trace one user action, network connection, or sensor reading through the solution.]": (
            "Consent, assign the arm, pre-test, study, then the post-test unlocks. Scores stay hidden."
        ),
        "[What practical improvement should the contribution deliver?]": (
            "Learning gain, post minus pre, shows whether the labs helped this one class."
        ),
    },
    "ppt/slides/slide5.xml": {
        "[State the overall result in one sentence.]": (
            "Build and evaluate a bilingual virtual laboratory against textbook study on the same tests."
        ),
        "[Analyse requirements and constraints for your project setting.]": (
            "Build 35 labs, classroom accounts, and an English/Kinyarwanda interface."
        ),
        "[Design and implement the proposed application, network, or IoT system.]": (
            "Give both arms the same 30-item tests, and lock the post-test until the pre-test is in."
        ),
        "[Verify a core function or target using a measurable test.]": (
            "Compare learning gain with a two-sided test at alpha 0.05."
        ),
    },
    "ppt/slides/slide6.xml": {
        "[Identify users, site conditions, data sources, and technical constraints as relevant.]": (
            "One senior class near Musanze. Guardian consent and student assent before any ID."
        ),
        "[Show the system architecture, network topology, or device-to-platform data flow.]": (
            "Browser labs plus a study server. The lab arm sees the simulations; the textbook arm does not."
        ),
        "[Explain what you will build, configure, deploy, or simulate, and in what order.]": (
            "Accounts and tests first, then one supervised session with the arms seated apart."
        ),
        "[Name a test scenario, the metric you will measure, and the expected result.]": (
            "Gain equals post minus pre. Two-sided Welch or Mann–Whitney at alpha 0.05."
        ),
    },
    "ppt/slides/slide7.xml": {
        "[List the main software tools, network equipment, sensors, or controllers and their roles.]": (
            "React and TypeScript in the browser. Express and SQLite hold the study records."
        ),
        "[Name the relevant protocols, interfaces, or storage and explain what each one connects or stores.]": (
            "An httpOnly cookie carries the user id. The export uses P-0001, not names or email."
        ),
        "[Name your simulator, lab or deployment environment, and the tools you will use for testing.]": (
            "Pilot the 30 items, then one class session. Python runs the comparison fixed in advance."
        ),
    },
    "ppt/slides/slide8.xml": {
        '[Initials and surname(s)], “Article title,” Journal Title, vol. [x], no. [x], pp. [xx–xx], [year], doi: [DOI].': (
            "Rwanda Education Board, “Competence-based curriculum: Summary of curriculum framework "
            "pre-primary to upper secondary,” Ministry of Education, 2015."
        ),
        '[Organisation], “System or product page title.” Accessed: [Month day, year]. [Online]. Available: [URL]': (
            "T. de Jong, M. C. Linn, and Z. C. Zacharia, “Physical and virtual laboratories in science "
            "and engineering education,” Science, vol. 340, no. 6130, pp. 305–308, 2013, "
            "doi: 10.1126/science.1230579."
        ),
        '[Organisation], “Standard, datasheet, or technical documentation title.” [Online]. Available: [URL]': (
            "N. Rutten, W. R. van Joolingen, and J. T. van der Veen, “The learning effects of computer "
            "simulations in science education,” Computers & Education, vol. 58, no. 1, pp. 136–153, 2012, "
            "doi: 10.1016/j.compedu.2011.07.017."
        ),
    },
}

NOTES: dict[str, tuple[str, str]] = {
    "ppt/notesSlides/notesSlide1.xml": (
        "15 seconds. Use this template for software, networking, IoT, or a combined project. "
        "Replace bracketed prompts. Keep the subtitle on a separate line if it applies. "
        "Seven speaking slides total five minutes. References are for panel questions.",
        "15 seconds. I am Mohammad Abdulmageed Mohammad Ahmad, number 25/30052, supervised by "
        "Severin NGARUYINTWARI. Pixel Hills is a bilingual virtual laboratory for one secondary "
        "class near Musanze.",
    ),
    "ppt/notesSlides/notesSlide2.xml": (
        "45 seconds. Use one concrete example. Include a citation if the evidence comes from a "
        "published source. Suggested maximum: 110 characters per response, including spaces.",
        "45 seconds. Senior science classes here are asked to investigate, not only to memorise. "
        "That is the competence-based curriculum. When the bench has no apparatus, the lesson "
        "falls back on the textbook. Students then cannot change a variable and see what happens. "
        "A screen that looks busy is not evidence of learning.",
    ),
    "ppt/notesSlides/notesSlide3.xml": (
        "45 seconds. Replace [1] and [2] with the numbers of your actual sources. If you cite a "
        "source earlier, number it first. Suggested maximum: 120 characters per response, including spaces.",
        "45 seconds. de Jong, Linn, and Zacharia found that a virtual laboratory supports concepts "
        "best beside a real bench, not instead of one. Rutten and colleagues found that simulations "
        "can improve laboratory learning, but the lesson around the screen decides the gain. What "
        "is still missing is a bilingual laboratory whose tests hide the answers and whose geography "
        "uses Rwanda’s own figures. Pixel Hills is 35 browser labs, two study arms, and a tutor that "
        "will not give the key.",
    ),
    "ppt/notesSlides/notesSlide4.xml": (
        "45 seconds. Explain the contribution in your setting and link it to the evidence on the "
        "preceding slide. Suggested maximum: 120 characters per response, including spaces.",
        "45 seconds. Both arms take the same 30 items before and after. Only the laboratory arm "
        "uses the simulations and the tutor. A student gives consent, is assigned to an arm, sits "
        "the pre-test, studies, and only then can open the post-test. The score stays hidden. What "
        "we will read is learning gain, post minus pre, for this one class.",
    ),
    "ppt/notesSlides/notesSlide5.xml": (
        "40 seconds. State one main objective. The numbered specific objectives describe the steps "
        "needed to achieve it. Select outcomes suited to your project. Suggested maximum: 110 "
        "characters per response.",
        "40 seconds. The aim is to build and evaluate a bilingual virtual laboratory against "
        "textbook study on the same tests. First, the 35 laboratories, the accounts, and the "
        "English and Kinyarwanda interface. Second, the same 30-item tests for both arms, with the "
        "post-test locked until the pre-test is in. Third, a two-sided comparison of learning gain "
        "at alpha 0.05.",
    ),
    "ppt/notesSlides/notesSlide6.xml": (
        "70 seconds. Choose a diagram suited to the project: component diagram, network topology, "
        "or sensor-to-dashboard data flow. Identify the test environment, what you will measure, "
        "and the expected result. Examples: correct output for software, packet loss or failover "
        "time for networking, and reading accuracy or delivery rate for IoT. Suggested maximum: "
        "110 characters per response.",
        "70 seconds. The class is one senior class near Musanze. A parent or guardian consents, and "
        "the student assents, before any participant id is created. The laboratory arm sees the "
        "simulations. The textbook arm does not. Accounts and tests come first, then one supervised "
        "session with the arms seated apart. Learning gain is post-test minus pre-test, and only "
        "when both scores exist. The comparison is two-sided, Welch or Mann–Whitney, at alpha 0.05. "
        "I expect the laboratory mean to be larger. That is the sign. The test itself looks both ways.",
    ),
    "ppt/notesSlides/notesSlide7.xml": (
        "40 seconds. Choose only technologies that apply. Examples: framework and database for "
        "software; routing protocol, switch, and simulator for networking; sensor, microcontroller, "
        "MQTT, and dashboard for IoT. Cite an API, protocol standard, or datasheet if used. "
        "Suggested maximum: 110 characters per response.",
        "40 seconds. The browser side is React and TypeScript. Express and SQLite hold the study "
        "records. Login sets an httpOnly cookie that carries only the user id. The export uses an "
        "anonymous id, such as P-0001, not the name or the email. The 30 items are piloted first, "
        "then one class sits the session. Python runs the comparison that was fixed in advance.",
    ),
    "ppt/notesSlides/notesSlide8.xml": (
        "Use IEEE numbering in order of first citation. Include only cited sources. Suitable "
        "sources include journal papers, existing systems, official protocol standards, API "
        "documents, and manufacturer datasheets. This slide is outside the five-minute talk.",
        "Backup slide, outside the five minutes. These are the only sources cited in the talk, in "
        "the order they appear. The curriculum summary is first, de Jong and colleagues second, "
        "and Rutten and colleagues third.",
    ),
}


SUBTITLE = "Chemistry, biology, physics, and the geography of Rwanda"


def xml_text(value: str) -> str:
    return (
        value.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )


def add_subtitle(xml: str) -> str:
    """Put the subject line under the title, inside the title box the template already sizes for two lines."""
    title = "Pixel Hills: A Bilingual Virtual Laboratory"
    token = f"<a:t>{title}</a:t></a:r></a:p>"
    if xml.count(token) != 1:
        raise SystemExit("Title paragraph not found for the subtitle")
    run = (
        '<a:r><a:rPr sz="2250" b="0">'
        '<a:solidFill><a:srgbClr val="53655B"/></a:solidFill>'
        '<a:latin typeface="Arial"/><a:ea typeface="Arial"/><a:cs typeface="Arial"/>'
        f"</a:rPr><a:t>{xml_text(SUBTITLE)}</a:t></a:r>"
    )
    paragraph = (
        '<a:p><a:pPr algn="l"><a:spcBef><a:spcPts val="600"/></a:spcBef>'
        '<a:defRPr sz="2250" b="0">'
        '<a:solidFill><a:srgbClr val="53655B"/></a:solidFill>'
        '<a:latin typeface="Arial"/><a:ea typeface="Arial"/><a:cs typeface="Arial"/>'
        "</a:defRPr></a:pPr>"
        f"{run}</a:p>"
    )
    return xml.replace(token, f"<a:t>{title}</a:t></a:r></a:p>{paragraph}", 1)


def replace_once(xml: str, old: str, new: str, label: str) -> str:
    token = f"<a:t>{old}</a:t>"
    count = xml.count(token)
    if count != 1:
        raise SystemExit(f"{label}: expected 1 occurrence of {old!r}, found {count}")
    return xml.replace(token, f"<a:t>{xml_text(new)}</a:t>", 1)


def build() -> None:
    if not SOURCE.is_file():
        raise SystemExit(f"Missing template: {SOURCE}")
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    replacements = {**SLIDES, **{name: {old: new} for name, (old, new) in NOTES.items()}}
    with zipfile.ZipFile(SOURCE) as zin, zipfile.ZipFile(
        OUTPUT, "w", compression=zipfile.ZIP_DEFLATED
    ) as zout:
        for item in zin.infolist():
            data = zin.read(item.filename)
            if item.filename in replacements:
                xml = data.decode("utf-8")
                for old, new in replacements[item.filename].items():
                    xml = replace_once(xml, old, new, item.filename)
                if item.filename == "ppt/slides/slide1.xml":
                    xml = add_subtitle(xml)
                if "[" in xml and any(
                    marker in xml
                    for marker in (
                        "[Enter",
                        "[Who",
                        "[How",
                        "[What",
                        "[State",
                        "[Analyse",
                        "[Design",
                        "[Verify",
                        "[Identify",
                        "[Show",
                        "[Explain",
                        "[Name",
                        "[List",
                        "[Compare",
                        "[Initials",
                        "[Organisation",
                        "[Case",
                        "[Full",
                    )
                ):
                    raise SystemExit(f"Placeholder text remains in {item.filename}")
                data = xml.encode("utf-8")
            zout.writestr(item, data)
    print(f"Wrote {OUTPUT} ({OUTPUT.stat().st_size} bytes)")


if __name__ == "__main__":
    build()
