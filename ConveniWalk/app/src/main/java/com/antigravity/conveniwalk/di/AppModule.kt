package com.antigravity.conveniwalk.di

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.preferencesDataStore
import androidx.room.Room
import com.antigravity.conveniwalk.data.AppDatabase
import com.antigravity.conveniwalk.data.dao.DayRecordDao
import com.antigravity.conveniwalk.data.dao.MealRecordDao
import com.antigravity.conveniwalk.data.dao.WeightRecordDao
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

private val Context.dataStore: DataStore<Preferences> by preferencesDataStore(name = "settings")

@Module
@InstallIn(SingletonComponent::class)
object AppModule {

    @Provides @Singleton
    fun provideDatabase(@ApplicationContext ctx: Context): AppDatabase =
        Room.databaseBuilder(ctx, AppDatabase::class.java, "conveniwalk.db").build()

    @Provides fun provideDayDao(db: AppDatabase): DayRecordDao = db.dayRecordDao()
    @Provides fun provideMealDao(db: AppDatabase): MealRecordDao = db.mealRecordDao()
    @Provides fun provideWeightDao(db: AppDatabase): WeightRecordDao = db.weightRecordDao()

    @Provides @Singleton
    fun provideDataStore(@ApplicationContext ctx: Context): DataStore<Preferences> = ctx.dataStore
}
