from rest_framework import serializers

class RouteSerializer(serializers.Serializer):
        origin = serializers.CharField(max_length=200)
        destination = serializers.CharField(max_length=200)
        departure_time = serializers.DateTimeField()
        load_weight = serializers.FloatField(min_value=0)
        # checkpoint_interval is used for determining on which miles need to show checkpoints
        checkpoint_interval = serializers.ChoiceField(
            choices=[10, 25, 50],
            default=25
        )
        
