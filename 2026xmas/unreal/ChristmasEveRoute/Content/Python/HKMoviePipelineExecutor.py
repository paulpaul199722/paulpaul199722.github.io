import unreal


@unreal.uclass()
class HKMoviePipelineExecutor(unreal.MoviePipelinePythonHostExecutor):
    active_movie_pipeline = unreal.uproperty(unreal.MoviePipeline)

    def _post_init(self):
        self.active_movie_pipeline = None

    @unreal.ufunction(override=True)
    def execute_delayed(self, pipeline_queue):
        jobs = pipeline_queue.get_jobs()
        if not jobs:
            unreal.log_error('HK cinematic render queue is empty')
            self.on_executor_errored_impl(None, True, 'HK cinematic render queue is empty')
            self.on_executor_finished_impl()
            return

        job = jobs[0]
        unreal.log('HK cinematic render starting with %s' % str(job.sequence))
        self.active_movie_pipeline = unreal.new_object(
            unreal.MoviePipeline,
            outer=self.get_last_loaded_world(),
            base_type=unreal.MoviePipeline,
        )
        self.active_movie_pipeline.on_movie_pipeline_work_finished_delegate.add_function_unique(
            self, 'on_movie_pipeline_finished'
        )
        self.active_movie_pipeline.initialize(job)

    @unreal.ufunction(override=True)
    def on_begin_frame(self):
        super(HKMoviePipelineExecutor, self).on_begin_frame()
        if self.active_movie_pipeline:
            progress = unreal.MoviePipelineLibrary.get_completion_percentage(self.active_movie_pipeline)
            if int(progress * 100) % 10 == 0:
                unreal.log('HK cinematic render %0.1f%%' % (progress * 100.0))

    @unreal.ufunction(ret=None, params=[unreal.MoviePipelineOutputData])
    def on_movie_pipeline_finished(self, output_data):
        unreal.log('HK cinematic render finished success=%s' % output_data.success)
        self.active_movie_pipeline = None
        if output_data.success:
            self.on_executor_finished_impl()
        else:
            self.on_executor_errored_impl(None, True, 'HK cinematic render failed')
            self.on_executor_finished_impl()
