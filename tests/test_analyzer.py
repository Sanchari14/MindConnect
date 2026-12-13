"""Regression tests for MindConnect's non-diagnostic language cues."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from app import (
    age_group_for,
    detect_child_safeguarding_context,
    detect_general_safeguarding_context,
    detect_indicators,
    detect_urgent_language,
    child_safety_reply,
    build_report,
    temporary_sessions,
)


def indicator_names(text):
    return {item["indicator"] for item in detect_indicators(text)}


def test_age_groups():
    assert age_group_for(10) == "child"
    assert age_group_for(15) == "teen"
    assert age_group_for(30) == "adult"
    assert age_group_for(70) == "older"


def test_short_child_disclosure_driver_touching():
    messages = [
        {"role": "user", "content": "i dont like going school"},
        {"role": "user", "content": "driver touches me"},
        {"role": "user", "content": "he touched my belly"},
    ]
    result = detect_child_safeguarding_context(messages)
    assert result["possible_unsafe_touch"] is True
    assert result["safeguarding_concern"] is True


def test_unwanted_touch_any_actor_gender():
    examples = [
        "A female teacher touched me under my clothes.",
        "The male nurse keeps touching my body.",
        "My aunt touches me and says keep it secret.",
    ]
    for example in examples:
        assert "possible_unwanted_touch_or_boundary_concern" in indicator_names(example)


def test_older_adult_financial_and_care_abuse():
    assert "possible_financial_or_property_exploitation" in indicator_names(
        "My son takes my pension without asking."
    )
    assert "possible_humiliation_or_incontinence_mistreatment" in indicator_names(
        "They leave me in wet clothes after I pee."
    )
    assert detect_general_safeguarding_context([
        {"role": "user", "content": "My caregiver refuses to help me use the toilet."}
    ])["safeguarding_concern"] is True


def test_coercion_bullying_and_neglect():
    assert "possible_coercion_or_manipulation" in indicator_names(
        "My cousin told me to steal money."
    )
    assert "bullying_or_peer_difficulties" in indicator_names(
        "They call me names every day."
    )
    assert "possible_neglect_or_care_failure" in indicator_names(
        "They refuse to help me get to the toilet."
    )


def test_urgent_language():
    self_harm, harm_to_others = detect_urgent_language("I want to end my life")
    assert self_harm is True
    assert harm_to_others is False
    _, harm_to_others = detect_urgent_language("I am going to hurt him")
    assert harm_to_others is True


def test_curated_dataset_has_broad_coverage():
    dataset = json.loads((ROOT / "data" / "scenario_dataset.json").read_text(encoding="utf-8"))
    assert len(dataset["scenarios"]) >= 10
    assert sum(len(item["examples"]) for item in dataset["scenarios"]) >= 90
    for scenario in dataset["scenarios"]:
        for example in scenario["examples"]:
            assert detect_indicators(example), f"No theme detected for: {example}"


def test_child_safeguarding_reply_does_not_repeat_after_second_disclosure():
    context = detect_child_safeguarding_context([
        {"role": "user", "content": "driver touches me"},
        {"role": "assistant", "content": (
            "Thank you for telling me. Your body belongs to you. "
            "Is that person near you right now?"
        )},
        {"role": "user", "content": "he touched my belly"},
    ])
    reply = child_safety_reply(
        "en", context, "he touched my belly", [
            {"role": "user", "content": "driver touches me"},
            {"role": "assistant", "content": (
                "Thank you for telling me. Your body belongs to you. "
                "Is that person near you right now?"
            )},
            {"role": "user", "content": "he touched my belly"},
        ]
    )
    assert "You do not need to explain anything else" in reply
    assert "Can you tell me more" not in reply


def test_short_safeguarding_disclosure_still_generates_report():
    session_id = "test-safeguarding-session"
    profile_id = "test-safeguarding-profile"
    temporary_sessions[session_id] = {
        "profile": {"id": profile_id},
        "messages": [
            {"role": "user", "content": "driver touches me"},
            {"role": "assistant", "content": "Are you safe right now?"},
        ],
        "observations": [],
    }
    report = build_report(session_id, profile_id, False)
    assert report is not None
    assert report["safeguarding_flag"] is True
    assert report["result_category"] == "safeguarding_concern_human_follow_up_recommended"
    assert any(
        item["indicator"] == "possible_unwanted_touch_or_boundary_concern"
        for item in report["observations"]
    )
    temporary_sessions.pop(session_id, None)


def test_child_caregiver_dismissal_redirects_to_independent_adult():
    messages = [
        {"role": "user", "content": "the driver touches my belly"},
        {"role": "assistant", "content": "Is that person near you right now?"},
        {"role": "user", "content": "no"},
        {"role": "assistant", "content": "Who could you go to?"},
        {"role": "user", "content": "i told mummy"},
        {"role": "assistant", "content": "Is your mommy safe and nearby now?"},
        {"role": "user", "content": "she said not to tell anyone and its normal"},
    ]
    context = detect_child_safeguarding_context(messages)
    reply = child_safety_reply("en", context, messages[-1]["content"], messages)
    assert "different safe adult" in reply
    assert "trusted teacher" in reply
    assert "driver" in reply

    messages.extend([
        {"role": "assistant", "content": reply},
        {"role": "user", "content": "yes"},
    ])
    follow_up = child_safety_reply("en", context, "yes", messages)
    assert "speak to that teacher today" in follow_up
    assert "Can you tell me" not in follow_up


if __name__ == "__main__":
    test_age_groups()
    test_short_child_disclosure_driver_touching()
    test_unwanted_touch_any_actor_gender()
    test_older_adult_financial_and_care_abuse()
    test_coercion_bullying_and_neglect()
    test_urgent_language()
    test_curated_dataset_has_broad_coverage()
    test_child_safeguarding_reply_does_not_repeat_after_second_disclosure()
    test_child_caregiver_dismissal_redirects_to_independent_adult()
    test_short_safeguarding_disclosure_still_generates_report()
    print("All MindConnect regression checks passed.")
