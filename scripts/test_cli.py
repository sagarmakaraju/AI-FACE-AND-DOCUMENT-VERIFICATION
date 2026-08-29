import os
import sys
import argparse
import json

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from modules.ocr_engine import OCREngine
from modules.tampering_detector import TamperingDetector
from modules.face_verifier import FaceVerifier
from modules.risk_engine import RiskEngine

def run_cli_test(doc_path, selfie_path):
    print('=' * 70)
    print('VERIFAI // MULTI-MODAL DOCUMENT & BIOMETRIC VERIFICATION CLI')
    print('=' * 70)
    print(f'Document File: {doc_path}')
    print(f'Selfie File:   {selfie_path}')
    print('-' * 70)
    
    if not os.path.exists(doc_path):
        print(f'Error: Document file not found at {doc_path}')
        return
    if not os.path.exists(selfie_path):
        print(f'Error: Selfie file not found at {selfie_path}')
        return
        
    print('Initializing AI Pipelines...')
    ocr = OCREngine()
    tampering = TamperingDetector()
    face = FaceVerifier()
    risk_engine = RiskEngine()
    
    print("\n[1/4] Executing RapidOCR ONNX...")
    ocr_res = ocr.process(doc_path)
    print(f'      Document Type:  {ocr_res.get("document_type")}')
    print(f'      OCR Confidence: {ocr_res.get("overall_confidence")}%')
    for k, v in ocr_res.get('extracted_fields', {}).items():
        print(f'      - {k.upper()}: {v.get("value")} (conf: {v.get("confidence")}%)')
        
    print("\n[2/4] Executing Forensic Tampering & ELA Analysis...")
    tamp_res = tampering.analyze(doc_path)
    print(f'      Tampering Score: {tamp_res.get("tampering_score")} / 100')
    print(f'      Classification:  {tamp_res.get("classification")}')
    for ind in tamp_res.get('indicators', []):
        print(f'      - Indicator: {ind}')
        
    print("\n[3/4] Executing Deep Facial Biometric Verification...")
    face_res = face.verify(doc_path, selfie_path)
    print(f'      Similarity Score: {face_res.get("similarity_score")}%')
    print(f'      Biometric Match:  {"MATCH" if face_res.get("is_match") else "MISMATCH"}')
    
    print("\n[4/4] Executing Validation & Multi-Factor Risk Engine...")
    val_res = risk_engine.validate_document(ocr_res)
    risk_res = risk_engine.assess_risk(ocr_res, tamp_res, face_res, val_res)
    
    print("\n" + "=" * 70)
    print('FINAL SCREENING VERDICT')
    print('=' * 70)
    print(f'Risk Level:       {risk_res.get("risk_level")}')
    print(f'Composite Score:  {risk_res.get("risk_score")} / 100')
    print("\nExplainable AI (XAI) Reasons:")
    for r in risk_res.get('reasons', []):
        print(f'  • {r}')
    print('=' * 70)

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='VERIFAI CLI Pipeline Tester')
    parser.add_argument('--sample', type=str, default='clean_aadhaar',
                        choices=['clean_aadhaar', 'tampered_pan', 'face_mismatch', 'poor_quality'])
    parser.add_argument('--doc', type=str)
    parser.add_argument('--selfie', type=str)
    args = parser.parse_args()
    
    sample_map = {
        'clean_aadhaar': ('static/samples/sample_clean_aadhaar.jpg', 'static/samples/selfie_person1.jpg'),
        'tampered_pan': ('static/samples/sample_tampered_pan.jpg', 'static/samples/selfie_person2.jpg'),
        'face_mismatch': ('static/samples/sample_face_mismatch_doc.jpg', 'static/samples/selfie_mismatch.jpg'),
        'poor_quality': ('static/samples/sample_poor_quality_dl.jpg', 'static/samples/selfie_person4.jpg')
    }
    
    if args.doc and args.selfie:
        doc_f = args.doc
        selfie_f = args.selfie
    else:
        doc_f, selfie_f = sample_map.get(args.sample, sample_map['clean_aadhaar'])
        
    run_cli_test(doc_f, selfie_f)
