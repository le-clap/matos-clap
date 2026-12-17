"""Tests for loan conventions: generation, access, signatures."""

from models.enums import AccessLevel
from tests.conftest import auth, dt, iso


def _setup(f_user, f_token, f_category, f_catalog, f_item, f_loan, **loan_kwargs):
    item = f_item(f_catalog(f_category()))
    borrower = f_user(AccessLevel.USER)
    clap = f_user(AccessLevel.CLAP)
    loan = f_loan(borrower, clap, [item], **loan_kwargs)
    return loan, borrower, clap, f_token(borrower), f_token(clap)


def _generate(client, loan, clap, token):
    return client.post(
        f"/api/loans/{loan.id}/convention",
        json={"president_id": clap.id, "vp_tech_id": clap.id},
        headers=auth(token),
    )


def test_generate_and_read(client, f_user, f_token, f_category, f_catalog, f_item, f_loan):
    loan, _, clap, borrower_tok, clap_tok = _setup(f_user, f_token, f_category, f_catalog, f_item, f_loan)

    r = _generate(client, loan, clap, clap_tok)
    assert r.status_code == 201
    assert r.json()["status"] == "pending"
    assert r.json()["loan"]["loaned_items"][0]["item"]["condition"] == "good"

    assert _generate(client, loan, clap, clap_tok).status_code == 409

    r = client.get(f"/api/loans/{loan.id}/convention", headers=auth(borrower_tok))
    assert r.status_code == 200
    assert r.json()["president"]["id"] == clap.id

    loan_r = client.get(f"/api/loans/{loan.id}", headers=auth(clap_tok))
    assert loan_r.json()["convention_status"] == "pending"


def test_access_rules(client, f_user, f_token, f_category, f_catalog, f_item, f_loan):
    loan, _, clap, borrower_tok, clap_tok = _setup(f_user, f_token, f_category, f_catalog, f_item, f_loan)
    stranger_tok = f_token(f_user(AccessLevel.USER))

    assert _generate(client, loan, clap, borrower_tok).status_code == 403
    assert client.get(f"/api/loans/{loan.id}/convention", headers=auth(clap_tok)).status_code == 404
    _generate(client, loan, clap, clap_tok)
    assert client.get(f"/api/loans/{loan.id}/convention", headers=auth(stranger_tok)).status_code == 403
    assert client.post(f"/api/loans/{loan.id}/convention/sign", headers=auth(stranger_tok)).status_code == 403
    # A CLAP member who is not the borrower cannot sign on their behalf.
    assert client.post(f"/api/loans/{loan.id}/convention/sign", headers=auth(clap_tok)).status_code == 403


def test_full_signature_flow(client, f_user, f_token, f_category, f_catalog, f_item, f_loan):
    loan, _, clap, borrower_tok, clap_tok = _setup(f_user, f_token, f_category, f_catalog, f_item, f_loan)
    starter = f_user(AccessLevel.CLAP)
    _generate(client, loan, clap, clap_tok)

    r = client.post(f"/api/loans/{loan.id}/convention/sign", headers=auth(borrower_tok))
    assert r.status_code == 200
    assert r.json()["status"] == "borrower_signed"
    assert client.post(f"/api/loans/{loan.id}/convention/sign", headers=auth(borrower_tok)).status_code == 409

    # Once signed, contacts are locked.
    r = client.patch(f"/api/loans/{loan.id}/convention", json={"vp_tech_id": starter.id}, headers=auth(clap_tok))
    assert r.status_code == 409
    assert client.delete(f"/api/loans/{loan.id}/convention", headers=auth(clap_tok)).status_code == 409

    # Starting the loan countersigns with whoever starts it (not the assignee).
    r = client.patch(f"/api/loans/{loan.id}", json={"actual_start_date": iso()}, headers=auth(f_token(starter)))
    assert r.status_code == 200
    assert r.json()["convention_status"] == "signed"
    conv = client.get(f"/api/loans/{loan.id}/convention", headers=auth(clap_tok)).json()
    assert conv["clap_signer"]["id"] == starter.id


def test_clap_can_sign_first(client, f_user, f_token, f_category, f_catalog, f_item, f_loan):
    loan, _, clap, borrower_tok, clap_tok = _setup(f_user, f_token, f_category, f_catalog, f_item, f_loan)
    _generate(client, loan, clap, clap_tok)

    r = client.patch(f"/api/loans/{loan.id}", json={"actual_start_date": iso()}, headers=auth(clap_tok))
    assert r.json()["convention_status"] == "clap_signed"
    r = client.post(f"/api/loans/{loan.id}/convention/sign", headers=auth(borrower_tok))
    assert r.json()["status"] == "signed"


def test_generated_after_start_is_countersigned(client, f_user, f_token, f_category, f_catalog, f_item, f_loan):
    loan, _, clap, _, clap_tok = _setup(f_user, f_token, f_category, f_catalog, f_item, f_loan, actual_start=dt(-1))

    r = _generate(client, loan, clap, clap_tok)
    assert r.json()["status"] == "clap_signed"
    assert r.json()["clap_signer"]["id"] == clap.id


def test_edit_delete_and_defaults(client, f_user, f_token, f_category, f_catalog, f_item, f_loan):
    loan, _, clap, _, clap_tok = _setup(f_user, f_token, f_category, f_catalog, f_item, f_loan)
    other = f_user(AccessLevel.CLAP)

    assert client.get(f"/api/loans/{loan.id}/convention/defaults", headers=auth(clap_tok)).json() == {
        "president": None,
        "vp_tech": None,
    }
    _generate(client, loan, clap, clap_tok)

    r = client.patch(f"/api/loans/{loan.id}/convention", json={"vp_tech_id": other.id}, headers=auth(clap_tok))
    assert r.status_code == 200
    assert r.json()["vp_tech"]["id"] == other.id
    r = client.patch(f"/api/loans/{loan.id}/convention", json={"vp_tech_id": 9999}, headers=auth(clap_tok))
    assert r.status_code == 404

    defaults = client.get(f"/api/loans/{loan.id}/convention/defaults", headers=auth(clap_tok)).json()
    assert defaults["president"]["id"] == clap.id
    assert defaults["vp_tech"]["id"] == other.id

    assert client.delete(f"/api/loans/{loan.id}/convention", headers=auth(clap_tok)).status_code == 204
    assert client.get(f"/api/loans/{loan.id}/convention", headers=auth(clap_tok)).status_code == 404


def test_deleting_loan_deletes_convention(client, f_user, f_token, f_category, f_catalog, f_item, f_loan):
    loan, _, clap, _, clap_tok = _setup(f_user, f_token, f_category, f_catalog, f_item, f_loan)
    _generate(client, loan, clap, clap_tok)
    assert client.delete(f"/api/loans/{loan.id}", headers=auth(clap_tok)).status_code == 204
