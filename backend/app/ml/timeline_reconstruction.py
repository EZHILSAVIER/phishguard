from typing import List, Dict

class TimelineReconstructor:
    def reconstruct(self, analysis_reasons: List[str]) -> Dict:
        """
        Reconstructs the attack timeline based on detected indicators.
        Stages: Lure -> Delivery -> Exploitation -> Action
        """
        timeline = []
        progress = 0
        
        # Stage 1: Lure Creation
        timeline.append({
            "stage": "Lure Creation",
            "desc": "Attacker crafted a convincing email using stolen branding.",
            "status": "completed"
        })
        progress = 25

        # Stage 2: Delivery
        timeline.append({
            "stage": "Delivery",
            "desc": "Email delivered to your inbox via spoofed headers.",
            "status": "completed"
        })
        progress = 50

        # Stage 3: Exploitation (The Trap)
        if any("Urgency" in r for r in analysis_reasons):
            timeline.append({
                "stage": "Exploitation Attempt",
                "desc": "Used urgency to bypass your critical thinking.",
                "status": "active" # Current stage
            })
            progress = 75
        elif any("Reward" in r for r in analysis_reasons):
             timeline.append({
                "stage": "Exploitation Attempt",
                "desc": "Used greed/reward promise to lure you.",
                "status": "active"
            })
             progress = 75
        else:
             timeline.append({
                "stage": "Exploitation Attempt",
                "desc": "Waiting for user interaction.",
                "status": "pending"
            })

        # Stage 4: Objective (The Goal)
        timeline.append({
            "stage": "Objective",
            "desc": "Theft of credentials or installation of malware.",
            "status": "pending"
        })

        return {
            "timeline": timeline,
            "current_stage_index": 2, # Assuming we caught it at Exploitation
            "attack_progress_percent": progress
        }

timeline_engine = TimelineReconstructor()
